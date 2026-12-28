import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import './VandeBharatBubbleLoader.css';

interface VandeBharatBubbleLoaderProps {
  onComplete: () => void;
  isReplay?: boolean;
}

/**
 * Translucent glossy soap bubbles positioned around the glass ring
 * (kept strictly around the perimeter so the photorealistic train stays crystal clear).
 */
const SCENE_BUBBLES = [
  { id: 'b1', x: '20%', y: '18%', size: 14, delay: '0s', dur: '5.6s' },
  { id: 'b2', x: '34%', y: '27%', size: 18, delay: '0.9s', dur: '6.2s' },
  { id: 'b3', x: '77%', y: '16%', size: 24, delay: '0.4s', dur: '5.8s' },
  { id: 'b4', x: '89%', y: '34%', size: 24, delay: '1.2s', dur: '6.6s' },
  { id: 'b5', x: '72%', y: '19%', size: 12, delay: '1.7s', dur: '5.1s' },
  { id: 'b6', x: '13%', y: '44%', size: 10, delay: '0.6s', dur: '4.9s' },
  { id: 'b7', x: '11%', y: '68%', size: 22, delay: '1.4s', dur: '6.0s' },
  { id: 'b8', x: '31%', y: '75%', size: 24, delay: '0.2s', dur: '6.4s' },
  { id: 'b9', x: '84%', y: '78%', size: 16, delay: '2.0s', dur: '5.4s' },
  { id: 'b10', x: '58%', y: '14%', size: 10, delay: '1.0s', dur: '5.2s' },
  { id: 'b11', x: '45%', y: '82%', size: 11, delay: '1.5s', dur: '5.7s' },
  { id: 'b12', x: '8%', y: '28%', size: 12, delay: '2.2s', dur: '6.1s' },
];

/**
 * Exact perspective coordinate math matching /images/vande-bharat-loader.webp (1205x451).
 * Inside the 1400x760 stage viewBox:
 *   Train sits at x=190, y=185, w=1040, h=389.3  (scale = 1040 / 1205 = 0.86307)
 *   Measured wheel-contact line slope m = 0.17622 (10.0°), vanishing point V = (154.8, 429.1)
 * Because uniform scaling around V preserves every line through V, the train's wheels
 * slide strictly along the gleaming steel rail from far back to hero front with 0 drift.
 */
const TRAIN_X = 190;
const TRAIN_Y = 185;
const TRAIN_W = 1040;
const TRAIN_H = 389.3;
const VP_X = 154.8;
const VP_Y = 429.1;

export default function VandeBharatBubbleLoader({
  onComplete,
  isReplay = false,
}: VandeBharatBubbleLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isPaused, setIsPaused] = useState(isReplay);

  // Lock background scroll on both html & body so no underlying scrollbar strip peeks through
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, []);

  // Auto-advance loading progress (~4.8s) so the back-to-front arrival finishes gracefully
  useEffect(() => {
    if (isPaused || isLeaving) return;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 2.0);
      });
    }, 90);

    return () => window.clearInterval(timer);
  }, [isPaused, isLeaving]);

  useEffect(() => {
    if (progress >= 100 && !isPaused && !isLeaving) {
      const doneTimer = window.setTimeout(() => {
        setIsLeaving(true);
        window.setTimeout(onComplete, 520);
      }, 420);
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
      className={`vb-loader ${isLeaving ? 'vb-loader--exit' : ''} ${isPaused ? 'vb-loader--loop' : ''}`}
      role="dialog"
      aria-label="Loading RailLinen Indian Railways"
    >
      {/* Top branding bar */}
      <header className="vb-loader__top">
        <div className="vb-loader__brand">
          <span className="vb-loader__dot" />
          <span className="mono">RAILLINEN • IR</span>
        </div>
        <span className="vb-loader__hint">
          <Sparkles size={14} />
          Indian Railways • Express Line
        </span>
      </header>

      {/* Central photorealistic perspective arrival stage */}
      <div className="vb-loader__stage" aria-hidden="true">
        {/* Soft pink-magenta & cobalt ambient aura matching reference photo */}
        <div className="vb-aura vb-aura--pink" />
        <div className="vb-aura vb-aura--blue" />

        <div className="vb-scene">
          {/* Translucent luminous glass ring + orbiting halo */}
          <div className="vb-glass-ring">
            <span className="vb-glass-ring__rim" />
            <span className="vb-glass-ring__glow" />
          </div>

          {/* Wide perspective SVG: overhead wires, steel tracks, neon speed trails & 3D train */}
          <svg
            className="vb-perspective-svg"
            viewBox="0 0 1400 760"
            preserveAspectRatio="xMidYMid meet"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="vbRailSteel" x1="154" y1="429" x2="1850" y2="728" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
                <stop offset="28%" stopColor="#EBF2FF" stopOpacity="0.94" />
                <stop offset="68%" stopColor="#354EA6" stopOpacity="0.94" />
                <stop offset="100%" stopColor="#1D2B64" stopOpacity="0.88" />
              </linearGradient>

              <linearGradient id="vbPinkBase" x1="-150" y1="375" x2="1950" y2="746" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
                <stop offset="26%" stopColor="#FF9EEB" stopOpacity="0.68" />
                <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0.72" />
                <stop offset="86%" stopColor="#9EC2FF" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#9EC2FF" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="vbPinkStreak" x1="154" y1="429" x2="1900" y2="760" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
                <stop offset="34%" stopColor="#FFB8F2" stopOpacity="1" />
                <stop offset="64%" stopColor="#FFFFFF" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#89B4FF" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="vbTrackGlow" x1="154" y1="429" x2="1850" y2="760" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
                <stop offset="35%" stopColor="#CC72FF" stopOpacity="0.28" />
                <stop offset="70%" stopColor="#4358E6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#3240A8" stopOpacity="0.06" />
              </linearGradient>

              <linearGradient id="vbOrbitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="26%" stopColor="#FFFFFF" stopOpacity="0.96" />
                <stop offset="62%" stopColor="#FFDFF9" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#9DC6FF" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="vbWireGrad" x1="154" y1="429" x2="1450" y2="-40" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
                <stop offset="50%" stopColor="#1D2B64" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#1D2B64" stopOpacity="0.08" />
              </linearGradient>

              <filter id="vbGlowSoft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="vbGlowWide" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>

            {/* Continuous overhead catenary wires extending smoothly past upper edge */}
            <g className="vb-wires" stroke="url(#vbWireGrad)" strokeWidth="1.4">
              <line x1={VP_X} y1={VP_Y} x2="1320" y2="-240" />
              <line x1={VP_X} y1={VP_Y} x2="1620" y2="-180" />
              <line x1={VP_X} y1={VP_Y} x2="1800" y2="-60" strokeOpacity="0.5" />
              <line x1={VP_X} y1={VP_Y} x2="980" y2="-260" strokeOpacity="0.35" />
            </g>

            {/* Sweeping orbital neon light arc behind the train (matches reference image) */}
            <path
              className="vb-orbit-arc"
              d="M 105 426 C 95 270 385 188 765 182 C 1105 178 1345 256 1355 376"
              stroke="url(#vbOrbitGrad)"
              strokeWidth="4"
              strokeLinecap="round"
              filter="url(#vbGlowSoft)"
            />

            {/* Soft wide glowing corridor underneath the rails */}
            <polygon
              points={`-520,${VP_Y - 115} ${VP_X},${VP_Y} 2150,782 2150,872 -520,${VP_Y - 106}`}
              fill="url(#vbTrackGlow)"
            />

            {/* Permanent subtle glowing neon-pink base rails (always visible from back to front) */}
            <g filter="url(#vbGlowSoft)">
              <line
                x1="-520"
                y1={VP_Y - 119}
                x2="2150"
                y2="780.7"
                stroke="url(#vbPinkBase)"
                strokeWidth="7"
              />
              <line
                x1="-520"
                y1={VP_Y - 114}
                x2="2150"
                y2="800"
                stroke="url(#vbPinkBase)"
                strokeWidth="4.5"
                strokeOpacity="0.72"
              />
            </g>

            {/* === PERSPECTIVE RAILWAY TRACKS (extending edge-to-edge on all screens) === */}
            {/* Far rail (behind visible wheels, beneath front skirt) */}
            <line
              x1="-520"
              y1={VP_Y - 96}
              x2="2150"
              y2="708"
              stroke="url(#vbRailSteel)"
              strokeWidth="2.4"
              strokeOpacity="0.62"
            />
            {/* Perspective sleepers positioned cleanly BELOW the wheel rail line */}
            <line
              className="vb-rail-sleepers"
              x1={VP_X}
              y1={VP_Y + 6}
              x2="2150"
              y2="812"
              stroke="#1C2A68"
              strokeWidth="20"
              strokeOpacity="0.22"
            />
            {/* Main near rail (EXACT wheel-contact line: slope = 0.17622, angle = 10.0°) */}
            <line
              x1="-520"
              y1={VP_Y - 119}
              x2="2150"
              y2="780.7"
              stroke="url(#vbRailSteel)"
              strokeWidth="4.5"
            />
            {/* Crisp white steel top edge catching the light directly under every wheel */}
            <line
              x1="-520"
              y1={VP_Y - 120.5}
              x2="2150"
              y2="778.5"
              stroke="#FFFFFF"
              strokeWidth="1.7"
              strokeOpacity="0.88"
            />
            {/* Outer companion track rail */}
            <line
              x1="-520"
              y1={VP_Y - 126}
              x2="2150"
              y2="814"
              stroke="#203278"
              strokeWidth="3.2"
              strokeOpacity="0.6"
            />

            {/* Animated high-speed neon pink-white pulses racing along the diagonal tracks */}
            <g className="vb-rail-streaks" filter="url(#vbGlowSoft)">
              <line
                className="vb-rail-streak vb-rail-streak--1"
                x1="-200"
                y1={VP_Y - 62}
                x2="2150"
                y2="780.7"
                stroke="url(#vbPinkStreak)"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <line
                className="vb-rail-streak vb-rail-streak--2"
                x1="-120"
                y1={VP_Y - 50}
                x2="2150"
                y2="814"
                stroke="url(#vbPinkStreak)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                className="vb-rail-streak vb-rail-streak--3"
                x1="-180"
                y1={VP_Y - 72}
                x2="2150"
                y2="742"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeOpacity="0.85"
                strokeLinecap="round"
              />
            </g>

            {/* === PHOTOREALISTIC 3D VANDE BHARAT EXPRESS (moves from back V → front hero!) === */}
            <g
              className="vb-train-approach"
              style={{ transformOrigin: `${VP_X}px ${VP_Y}px` }}
            >
              {/* Tight contact shadow sitting directly under the wheels along the rail */}
              <polygon
                className="vb-train-ground-shadow"
                points={`${TRAIN_X + 16},${TRAIN_Y + TRAIN_H * 0.67} ${TRAIN_X + TRAIN_W * 0.84},${TRAIN_Y + TRAIN_H * 1.01} ${TRAIN_X + TRAIN_W * 0.81},${TRAIN_Y + TRAIN_H * 1.08} ${TRAIN_X + 10},${TRAIN_Y + TRAIN_H * 0.70}`}
                fill="#131C4A"
                opacity="0.46"
                filter="url(#vbGlowWide)"
              />

              {/* Crisp isolated 60 KB transparent WebP render matching uploaded reference photo */}
              <image
                href="/images/vande-bharat-loader.webp"
                x={TRAIN_X}
                y={TRAIN_Y}
                width={TRAIN_W}
                height={TRAIN_H}
                preserveAspectRatio="xMidYMid meet"
                className="vb-train-img"
              />

              {/* Subtle headlight star-glint centered directly on the measured LED lens (78.67%, 47.2%) */}
              <g className="vb-headlight-flare" filter="url(#vbGlowSoft)">
                <circle
                  cx={TRAIN_X + TRAIN_W * 0.7867}
                  cy={TRAIN_Y + TRAIN_H * 0.472}
                  r="13"
                  fill="#D6ECFF"
                  opacity="0.52"
                />
                <circle
                  cx={TRAIN_X + TRAIN_W * 0.7867}
                  cy={TRAIN_Y + TRAIN_H * 0.472}
                  r="5.5"
                  fill="#FFFFFF"
                />
              </g>
            </g>

            {/* Front foreground highlight glint sweeping past the lower track rail */}
            <line
              className="vb-foreground-glint"
              x1={VP_X}
              y1={VP_Y}
              x2="2150"
              y2="780.7"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeOpacity="0.9"
              strokeLinecap="round"
              filter="url(#vbGlowSoft)"
            />
          </svg>

          {/* Glossy translucent soap bubbles floating delicately around the ring */}
          <div className="vb-bubbles-layer">
            {SCENE_BUBBLES.map((b) => (
              <span
                key={b.id}
                className="vb-bubble"
                style={{
                  left: b.x,
                  top: b.y,
                  width: b.size,
                  height: b.size,
                  animationDelay: b.delay,
                  animationDuration: b.dur,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Preserved Bottom Glass Card UI */}
      <footer className="vb-loader__bottom">
        <div className="vb-loader__title-row">
          <h2 className="vb-loader__title">INDIAN RAILWAYS</h2>
          <p className="vb-loader__subtitle mono">
            {isPaused
              ? 'INTERACTIVE PREVIEW'
              : `INITIALIZING OFFLINE TELEMETRY • ${Math.round(progress)}%`}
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
