import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import './VandeBharatBubbleLoader.css';

/**
 * Vande Bharat Soap-Bubble Loading Animation
 *
 * Adapted directly from the Originkit Three.js Fresnel "Bubble Type" shader
 * (MIT-licensed Codrops concept by Ksenia Kondrashova). Instead of sampling
 * glyphs from a text input, we rasterize an aerodynamic Vande Bharat Express
 * silhouette into an offscreen 2D canvas and blow every lit pixel as an
 * iridescent soap-film bubble that continuously fills, pops, refills, and
 * lifts away under the pointer.
 */

const MAX_PARTICLES = 18000;
const SCALE_FACTOR = 0.06;
const CAM_DISTANCE = 20;
const SPHERE_DETAIL = 3;
const EDGE_GLOW = 2.0;

const BUBBLE_SETTINGS = {
  tint: '#EAF3FF',
  opacity: 0.42, // body floor beneath the Fresnel rim
  bubble: 1.55, // max instance scale
  step: 4, // pixel sampling stride for crisp train outline at smooth 60fps
  growth: 0.002 + Math.pow(9, 2) * 0.00035,
  scatter: 0.35,
  hoverRadius: 7.5,
  hoverLift: 3.6,
};

const BUBBLE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying float vFresnel;

  float rand(vec2 co) {
    return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vNormal = normal * rand(instanceMatrix[3].xz);

    vec4 worldPosition = modelMatrix * instanceMatrix * vec4(position + vec3(0.0, 0.3, 0.0), 1.0);
    vec3 toEye = normalize(worldPosition.xyz - cameraPosition - vec3(1.0, 2.0, 0.0));
    vFresnel = pow(1.0 + dot(toEye, normal), 3.0);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const BUBBLE_FRAGMENT = /* glsl */ `
  uniform vec3 uTint;
  uniform float uEdge;
  uniform float uBody;

  varying vec3 vNormal;
  varying float vFresnel;

  void main() {
    vec3 colored = mix(vNormal, vec3(1.0), 0.75) * uTint;
    gl_FragColor = vec4(colored, uBody + uEdge * vFresnel);
  }
`;

interface BubbleParticle {
  x: number;
  y: number;
  z: number;
  scale: number;
  maxScale: number;
  deltaScale: number;
  lift: number;
  hover: number;
  riseJitter: number;
}

/**
 * Draws a clean, iconic side-profile silhouette of the Vande Bharat Express
 * (trailing coach + vestibule + aerodynamic nose coach + pantograph + wheels + track + speed streaks).
 */
function drawVandeBharatMask(canvas: HTMLCanvasElement, drawW: number, drawH: number) {
  canvas.width = drawW;
  canvas.height = drawH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  ctx.clearRect(0, 0, drawW, drawH);

  // Normalize all coordinates to a 900 x 300 logical box centered in canvas
  const sx = drawW / 900;
  const sy = drawH / 300;
  const s = Math.min(sx, sy);
  const ox = (drawW - 900 * s) / 2;
  const oy = (drawH - 300 * s) / 2;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);

  // Helper for rounded rects
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';

  // --- Dynamic trailing speed lines (left side) ---
  ctx.fillRect(14, 108, 72, 6);
  ctx.fillRect(38, 134, 48, 5);
  ctx.fillRect(8, 160, 78, 7);
  ctx.fillRect(46, 186, 40, 5);

  // --- Coach 2 (Rear / Left coach) ---
  rr(98, 92, 330, 120, 14);
  ctx.fill();

  // Roof AC pod on Coach 2
  rr(138, 80, 96, 12, 5);
  ctx.fill();

  // Overhead diamond pantograph on Coach 2
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(318, 92);
  ctx.lineTo(354, 52);
  ctx.lineTo(306, 28);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(278, 28);
  ctx.lineTo(340, 28);
  ctx.stroke();
  // Overhead catenary contact wire hint
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 24);
  ctx.lineTo(820, 24);
  ctx.stroke();

  // --- Coupling vestibule connector ---
  ctx.fillRect(426, 106, 22, 92);

  // --- Coach 1 (Lead Vande Bharat Aerodynamic Nose Coach) ---
  ctx.beginPath();
  ctx.moveTo(458, 92);
  ctx.lineTo(662, 92);
  // Iconic Vande Bharat curved downward sloping nose roof
  ctx.bezierCurveTo(732, 92, 796, 128, 846, 168);
  // Rounded bullet nose tip
  ctx.quadraticCurveTo(868, 184, 860, 200);
  ctx.quadraticCurveTo(852, 214, 822, 214);
  ctx.lineTo(458, 214);
  ctx.quadraticCurveTo(446, 214, 446, 200);
  ctx.lineTo(446, 104);
  ctx.quadraticCurveTo(446, 92, 458, 92);
  ctx.closePath();
  ctx.fill();

  // Roof fairing on lead coach
  rr(496, 80, 128, 12, 5);
  ctx.fill();

  // --- Cutouts (windows, windshield, door seams, livery stripe) ---
  ctx.globalCompositeOperation = 'destination-out';

  // Coach 2 passenger windows (crisp horizontal ribbon of windows)
  for (let i = 0; i < 4; i++) {
    rr(122 + i * 68, 118, 52, 34, 6);
    ctx.fill();
  }
  // Coach 2 door outline gap
  ctx.fillRect(396, 106, 5, 106);

  // Coach 1 passenger windows
  for (let i = 0; i < 3; i++) {
    rr(474 + i * 68, 118, 52, 34, 6);
    ctx.fill();
  }

  // Aerodynamic wraparound cockpit windshield cutout
  ctx.beginPath();
  ctx.moveTo(688, 104);
  ctx.bezierCurveTo(726, 106, 764, 126, 794, 152);
  ctx.lineTo(728, 152);
  ctx.quadraticCurveTo(708, 152, 696, 136);
  ctx.closePath();
  ctx.fill();

  // Side cab pilot window
  ctx.beginPath();
  ctx.moveTo(664, 114);
  ctx.lineTo(686, 114);
  ctx.lineTo(698, 148);
  ctx.lineTo(664, 148);
  ctx.closePath();
  ctx.fill();

  // Sleek Vande Bharat horizontal blue-stripe band cutout across both coaches
  ctx.fillRect(98, 166, 330, 8);
  ctx.fillRect(446, 166, 314, 8);

  // Angled nose stripe & headlamp slot
  ctx.beginPath();
  ctx.moveTo(760, 166);
  ctx.lineTo(816, 186);
  ctx.lineTo(810, 195);
  ctx.lineTo(752, 174);
  ctx.closePath();
  ctx.fill();

  // Subtle nose coupler seam
  ctx.fillRect(838, 198, 18, 5);

  // Clear bottom notches for bogie wheels so wheels read cleanly
  const wheelXs = [152, 200, 332, 380, 508, 556, 692, 740];
  for (const wx of wheelXs) {
    ctx.beginPath();
    ctx.arc(wx, 224, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Switch back to normal additive drawing for crisp wheels & track
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffffff';

  for (const wx of wheelXs) {
    ctx.beginPath();
    ctx.arc(wx, 226, 16, 0, Math.PI * 2);
    ctx.fill();

    // Hollow hub ring
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(wx, 226, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  // Bogie chassis bars connecting wheel pairs
  ctx.fillRect(142, 214, 68, 7);
  ctx.fillRect(322, 214, 68, 7);
  ctx.fillRect(498, 214, 68, 7);
  ctx.fillRect(682, 214, 68, 7);

  // Track rail underneath
  ctx.fillRect(28, 246, 844, 7);
  // Subtle sleeper dashes beneath rail
  for (let x = 44; x < 860; x += 48) {
    ctx.fillRect(x, 258, 24, 6);
  }

  ctx.restore();
}

function makeBubble(x: number, y: number): BubbleParticle {
  return {
    x: x + BUBBLE_SETTINGS.scatter * (Math.random() - 0.5),
    y: y + BUBBLE_SETTINGS.scatter * (Math.random() - 0.5),
    z: 0,
    scale: 0.1 * Math.random(),
    maxScale: Math.pow(Math.random(), 3) * BUBBLE_SETTINGS.bubble,
    deltaScale: BUBBLE_SETTINGS.growth * (0.4 + Math.random()),
    lift: 0,
    hover: 0,
    riseJitter: 0.4 + 0.8 * Math.random(),
  };
}

class VandeBharatBubbleScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  private group = new THREE.Group();
  private maskCanvas: HTMLCanvasElement;
  private geometry: THREE.IcosahedronGeometry;
  private material: THREE.ShaderMaterial;
  private mesh: THREE.InstancedMesh | null = null;
  private dummy = new THREE.Object3D();
  private particles: BubbleParticle[] = [];
  private box = { wScene: 0, hScene: 0 };
  private pointer = new THREE.Vector2();
  private pointerOver = false;
  private width = 1;
  private height = 1;
  private frameId = 0;
  private lastT = 0;
  private disposed = false;
  private elapsed = 0;

  constructor(container: HTMLElement) {
    this.container = container;

    const isSmallScreen = window.innerWidth < 560;
    this.geometry = new THREE.IcosahedronGeometry(0.2, isSmallScreen ? 2 : SPHERE_DETAIL);

    this.renderer = new THREE.WebGLRenderer({ antialias: !isSmallScreen, alpha: true });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = this.renderer.domElement;
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);
    this.scene.add(this.group);

    this.maskCanvas = document.createElement('canvas');

    this.material = new THREE.ShaderMaterial({
      vertexShader: BUBBLE_VERTEX,
      fragmentShader: BUBBLE_FRAGMENT,
      uniforms: {
        uTint: { value: new THREE.Color(BUBBLE_SETTINGS.tint) },
        uEdge: { value: EDGE_GLOW },
        uBody: { value: BUBBLE_SETTINGS.opacity },
      },
      depthTest: false,
      transparent: true,
    });

    this.container.addEventListener('pointerdown', this.onPointerMove);
    this.container.addEventListener('pointermove', this.onPointerMove);
    this.container.addEventListener('pointerup', this.onPointerUp);
    this.container.addEventListener('pointerleave', this.onPointerLeave);
    this.container.addEventListener('pointercancel', this.onPointerLeave);
  }

  private onPointerMove = (e: PointerEvent) => {
    const rect = this.container.getBoundingClientRect();
    this.pointer.set(
      (e.clientX - rect.left - rect.width / 2) * SCALE_FACTOR,
      -(e.clientY - rect.top - rect.height / 2) * SCALE_FACTOR
    );
    this.pointerOver = true;
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerType === 'touch') {
      this.pointerOver = false;
    }
  };

  private onPointerLeave = () => {
    this.pointerOver = false;
  };

  private buildTrainParticles() {
    // Fit the train comfortably inside mobile (320px+) and desktop viewports
    const drawW = Math.max(240, Math.min(920, Math.floor(this.width * 0.94)));
    const drawH = Math.max(96, Math.floor(drawW / 3));

    drawVandeBharatMask(this.maskCanvas, drawW, drawH);
    const ctx = this.maskCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, drawW, drawH).data;
    const step = drawW < 420 ? 3 : drawW < 640 ? 4 : BUBBLE_SETTINGS.step;

    this.box.wScene = drawW * SCALE_FACTOR;
    this.box.hScene = drawH * SCALE_FACTOR;

    const nextParticles: BubbleParticle[] = [];
    for (let y = 0; y < drawH; y += step) {
      for (let x = 0; x < drawW; x += step) {
        if (nextParticles.length >= MAX_PARTICLES) break;
        const alpha = imgData[(x + y * drawW) * 4 + 3];
        if (alpha > 110) {
          nextParticles.push(makeBubble(x * SCALE_FACTOR, y * SCALE_FACTOR));
        }
      }
      if (nextParticles.length >= MAX_PARTICLES) break;
    }

    this.particles = nextParticles;

    if (this.mesh) {
      this.group.remove(this.mesh);
      this.mesh.dispose();
    }

    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, this.particles.length);
    const identity = new THREE.Matrix4();
    for (let i = 0; i < this.particles.length; i++) {
      this.mesh.setMatrixAt(i, identity);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.frustumCulled = false;
    this.mesh.position.x = -0.5 * this.box.wScene;
    this.mesh.position.y = -0.52 * this.box.hScene;
    this.group.add(this.mesh);
  }

  private updateCamera() {
    const aspect = Math.max(1, this.width) / Math.max(1, this.height);
    const spanH = this.height * SCALE_FACTOR;
    this.camera.aspect = aspect;
    this.camera.position.set(0, 0, CAM_DISTANCE);
    this.camera.lookAt(0, 0, 0);
    this.camera.fov = 2 * Math.atan(spanH / 2 / CAM_DISTANCE) * (180 / Math.PI);
    this.camera.near = 0.1;
    this.camera.far = CAM_DISTANCE + 100;
    this.camera.updateProjectionMatrix();
  }

  setSize(width: number, height: number) {
    if (this.disposed) return;
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.renderer.setSize(this.width, this.height, false);
    this.updateCamera();
    this.buildTrainParticles();
  }

  start() {
    this.lastT = performance.now();
    const loop = () => {
      if (this.disposed) return;
      this.frameId = requestAnimationFrame(loop);
      this.tick();
    };
    this.frameId = requestAnimationFrame(loop);
  }

  private tick() {
    if (!this.mesh) return;
    const now = performance.now();
    let dt = (now - this.lastT) / 1000;
    this.lastT = now;
    if (!isFinite(dt) || dt < 0) dt = 0;
    if (dt > 0.05) dt = 0.05;
    this.elapsed += dt;

    // Subtle floating motion like gliding smoothly on rails
    this.group.position.y = Math.sin(this.elapsed * 1.4) * 0.16;

    const k = dt * 60;
    const localX = this.pointer.x + 0.5 * this.box.wScene;
    const localY = this.pointer.y + 0.52 * this.box.hScene;
    const radius = BUBBLE_SETTINGS.hoverRadius;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.scale += p.deltaScale * k;
      if (p.scale >= p.maxScale) {
        p.scale = 0;
        p.maxScale = Math.pow(Math.random(), 3) * BUBBLE_SETTINGS.bubble;
        p.deltaScale = BUBBLE_SETTINGS.growth * (0.4 + Math.random());
      }

      const y = this.box.hScene - p.y;
      let target = 0;
      if (this.pointerOver) {
        const dx = p.x - localX;
        const dy = y - localY;
        const d = Math.sqrt(dx * dx + dy * dy);
        const near = Math.max(0, 1 - d / radius);
        target = near * near;
      }

      p.hover += (target - p.hover) * (1 - Math.exp(-dt * 5));
      p.lift = p.hover * BUBBLE_SETTINGS.hoverLift * p.riseJitter;

      this.dummy.quaternion.identity();
      this.dummy.position.set(p.x, y + p.lift, p.z);
      this.dummy.scale.setScalar(Math.max(0, p.scale));
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }

    this.mesh.instanceMatrix.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    this.container.removeEventListener('pointerdown', this.onPointerMove);
    this.container.removeEventListener('pointermove', this.onPointerMove);
    this.container.removeEventListener('pointerup', this.onPointerUp);
    this.container.removeEventListener('pointerleave', this.onPointerLeave);
    this.container.removeEventListener('pointercancel', this.onPointerLeave);

    if (this.mesh) {
      this.group.remove(this.mesh);
      this.mesh.dispose();
      this.mesh = null;
    }
    this.geometry.dispose();
    this.material.dispose();
    this.scene.clear();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

interface VandeBharatBubbleLoaderProps {
  onComplete: () => void;
  isReplay?: boolean;
}

export default function VandeBharatBubbleLoader({
  onComplete,
  isReplay = false,
}: VandeBharatBubbleLoaderProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isPaused, setIsPaused] = useState(isReplay);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let scene: VandeBharatBubbleScene | null = null;
    try {
      scene = new VandeBharatBubbleScene(el);
      scene.setSize(el.clientWidth, el.clientHeight);
      scene.start();
    } catch {
      setWebglFailed(true);
      return;
    }

    const ro = new ResizeObserver(() => {
      scene?.setSize(el.clientWidth, el.clientHeight);
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      scene?.dispose();
    };
  }, []);

  // Auto-advance loading progress (~3.6s) unless paused for interactive bubble play
  useEffect(() => {
    if (isPaused || isLeaving) return;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 2.5);
      });
    }, 85);

    return () => window.clearInterval(timer);
  }, [isPaused, isLeaving]);

  useEffect(() => {
    if (progress >= 100 && !isPaused && !isLeaving) {
      const doneTimer = window.setTimeout(() => {
        setIsLeaving(true);
        window.setTimeout(onComplete, 550);
      }, 280);
      return () => window.clearTimeout(doneTimer);
    }
  }, [progress, isPaused, isLeaving, onComplete]);

  const handleEnterNow = () => {
    if (isLeaving) return;
    setProgress(100);
    setIsLeaving(true);
    window.setTimeout(onComplete, 480);
  };

  return (
    <div
      className={`vb-loader ${isLeaving ? 'vb-loader--exit' : ''}`}
      role="dialog"
      aria-label="Loading RailLinen Vande Bharat Express"
    >
      <div className="vb-loader__glow" aria-hidden="true" />

      <header className="vb-loader__top">
        <div className="vb-loader__brand">
          <span className="vb-loader__dot" />
          <span className="mono">RAILLINEN • 22436</span>
        </div>
        <span className="vb-loader__hint">
          <Sparkles size={14} />
          Move cursor over the train to lift bubbles
        </span>
      </header>

      <div className="vb-loader__stage" ref={stageRef}>
        {webglFailed && (
          <svg
            className="vb-loader__fallback"
            viewBox="0 0 900 300"
            fill="none"
            aria-label="Vande Bharat Express Silhouette"
          >
            <rect x="98" y="92" width="330" height="120" rx="14" stroke="#d8ebff" strokeWidth="4" />
            <path
              d="M458 92 H662 C732 92 796 128 846 168 Q868 184 860 200 Q852 214 822 214 H458 Q446 214 446 200 V104 Q446 92 458 92 Z"
              stroke="#d8ebff"
              strokeWidth="4"
            />
            <line x1="28" y1="246" x2="872" y2="246" stroke="#7ab3ff" strokeWidth="5" />
          </svg>
        )}
      </div>

      <footer className="vb-loader__bottom">
        <div className="vb-loader__title-row">
          <h2 className="vb-loader__title">VANDE BHARAT EXPRESS</h2>
          <p className="vb-loader__subtitle mono">
            {isPaused ? 'INTERACTIVE PREVIEW' : `INITIALIZING OFFLINE TELEMETRY • ${Math.round(progress)}%`}
          </p>
        </div>

        <div className="vb-loader__track">
          <div
            className="vb-loader__bar"
            style={{ width: `${isPaused ? 100 : progress}%` }}
          />
        </div>

        <div className="vb-loader__actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setIsPaused((p) => !p)}
          >
            {isPaused ? <Play size={14} /> : <Pause size={14} />}
            {isPaused ? 'Resume Auto-Enter' : 'Stay & Play'}
          </button>

          <button
            type="button"
            id="loader-enter-btn"
            className="btn btn-primary btn-sm"
            onClick={handleEnterNow}
          >
            Enter Platform
            <ArrowRight size={14} />
          </button>
        </div>
      </footer>
    </div>
  );
}
