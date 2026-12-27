import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import './VandeBharatBubbleLoader.css';

interface VandeBharatBubbleLoaderProps {
  onComplete: () => void;
  isReplay?: boolean;
}

/**
 * Secondary slipstream bubbles positioned strictly behind & around the moving train
 * so the 4-coach Indian Railways express stays 100% sharp and unobstructed.
 */
const SLIPSTREAM_BUBBLES = [
  { id: 'sb-1', left: '0%', top: '28%', size: 8, delay: '0s', dur: '2.6s' },
  { id: 'sb-2', left: '-3%', top: '44%', size: 12, delay: '0.45s', dur: '3.0s' },
  { id: 'sb-3', left: '-6%', top: '60%', size: 7, delay: '0.8s', dur: '2.4s' },
  { id: 'sb-4', left: '-9%', top: '34%', size: 10, delay: '1.1s', dur: '2.8s' },
  { id: 'sb-5', left: '-12%', top: '52%', size: 6, delay: '1.4s', dur: '2.5s' },
  { id: 'sb-6', left: '-1.5%', top: '70%', size: 9, delay: '0.6s', dur: '2.7s' },
  { id: 'sb-7', left: '14%', top: '16%', size: 6, delay: '0.9s', dur: '3.1s' },
  { id: 'sb-8', left: '34%', top: '14%', size: 7, delay: '1.6s', dur: '3.3s' },
  { id: 'sb-9', left: '-5%', top: '22%', size: 9, delay: '1.3s', dur: '2.9s' },
  { id: 'sb-10', left: '-8%', top: '66%', size: 7, delay: '0.3s', dur: '2.85s' },
];

const MIDDLE_COACHES = [
  { x: 392, hasDoorRight: true, hasPanto: false, hasAc: true, id: 'coach-3' },
  { x: 758, hasDoorRight: true, hasPanto: true, hasAc: false, id: 'coach-2' },
];

export default function VandeBharatBubbleLoader({
  onComplete,
  isReplay = false,
}: VandeBharatBubbleLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isPaused, setIsPaused] = useState(isReplay);

  // Lock background scroll while full-screen loader is visible
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Auto-advance loading progress (~4.4s) unless paused for interactive preview
  useEffect(() => {
    if (isPaused || isLeaving) return;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 2.2);
      });
    }, 90);

    return () => window.clearInterval(timer);
  }, [isPaused, isLeaving]);

  useEffect(() => {
    if (progress >= 100 && !isPaused && !isLeaving) {
      const doneTimer = window.setTimeout(() => {
        setIsLeaving(true);
        window.setTimeout(onComplete, 520);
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

      {/* Central realistic 4-coach express animation stage */}
      <div className="vb-loader__stage" aria-hidden="true">
        <div className="vb-stage__ambient" />

        <div className="vb-track-corridor">
          {/* Overhead catenary wire & passing masts aligned to pantograph height */}
          <div className="vb-catenary">
            <div className="vb-catenary__wire" />
            <div className="vb-catenary__masts" />
          </div>

          <div className="vb-train-runner">
            <div className="vb-train__aura" />

            {/* Subtle horizontal motion-blur trail behind rear coach */}
            <div className="vb-motion-trail">
              <span className="vb-streak vb-streak--1" />
              <span className="vb-streak vb-streak--2" />
              <span className="vb-streak vb-streak--3" />
              <span className="vb-streak vb-streak--4" />
            </div>

            {/* Secondary glowing bubbles hugging the train's slipstream */}
            <div className="vb-slipstream-bubbles">
              {SLIPSTREAM_BUBBLES.map((b) => (
                <span
                  key={b.id}
                  className="vb-bubble"
                  style={{
                    left: b.left,
                    top: b.top,
                    width: b.size,
                    height: b.size,
                    animationDelay: b.delay,
                    animationDuration: b.dur,
                  }}
                />
              ))}
            </div>

            <div className="vb-train__shadow" />

            {/* Crisp 4-Coach Indian Railways Express SVG (facing right) */}
            <svg
              className="vb-train__svg"
              viewBox="0 0 1656 198"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="vbBodyGrad" x1="0" y1="54" x2="0" y2="158" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="60%" stopColor="#F2F6FF" />
                  <stop offset="100%" stopColor="#D3DDF5" />
                </linearGradient>

                <linearGradient id="vbBlueGrad" x1="0" y1="60" x2="0" y2="158" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2654D8" />
                  <stop offset="55%" stopColor="#1A3BA8" />
                  <stop offset="100%" stopColor="#122773" />
                </linearGradient>

                <linearGradient id="vbGlassGrad" x1="0" y1="78" x2="0" y2="112" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0E1730" />
                  <stop offset="48%" stopColor="#1B2E5E" />
                  <stop offset="100%" stopColor="#0B1224" />
                </linearGradient>

                <linearGradient id="vbSheenGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
                  <stop offset="50%" stopColor="#BFD9FF" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="vbSaffronGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FF7A29" />
                  <stop offset="65%" stopColor="#FF542E" />
                  <stop offset="100%" stopColor="#FF8A3D" />
                </linearGradient>

                <linearGradient id="vbBeamGrad" x1="1512" y1="138" x2="1656" y2="138" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.88" />
                  <stop offset="28%" stopColor="#CFE6FF" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="vbSkirtGrad" x1="0" y1="146" x2="0" y2="164" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#354066" />
                  <stop offset="100%" stopColor="#1A213A" />
                </linearGradient>

                <radialGradient id="vbWheelGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#C8D4F0" />
                  <stop offset="50%" stopColor="#5C688A" />
                  <stop offset="100%" stopColor="#252C44" />
                </radialGradient>

                <filter id="vbLightGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                <clipPath id="clipCoach4">
                  <rect x="26" y="60" width="346" height="96" rx="11" />
                </clipPath>
                <clipPath id="clipCoach3">
                  <rect x="392" y="60" width="346" height="96" rx="9" />
                </clipPath>
                <clipPath id="clipCoach2">
                  <rect x="758" y="60" width="346" height="96" rx="9" />
                </clipPath>
                <clipPath id="clipLeadCoach">
                  <path d="M1134 60 H1358 C1426 60 1488 90 1538 130 Q1554 142 1548 151 Q1542 156 1518 156 H1134 Q1124 156 1124 146 V70 Q1124 60 1134 60 Z" />
                </clipPath>
              </defs>

              {/* Volumetric forward headlight cone */}
              <polygon
                className="vb-headlight-beam"
                points="1526,126 1656,94 1656,176 1526,144"
                fill="url(#vbBeamGrad)"
              />

              {/* === COACH 4 (Rear Coach) === */}
              <rect x="78" y="52" width="94" height="9" rx="4" fill="#E3ECFF" stroke="#B7C8EB" strokeWidth="1" />
              <g clipPath="url(#clipCoach4)">
                <rect x="26" y="60" width="346" height="96" rx="11" fill="url(#vbBodyGrad)" />
                <rect x="26" y="60" width="346" height="8" fill="#1F48C7" />
                <rect x="26" y="77" width="346" height="39" fill="#1E2C52" />
                <rect x="26" y="124" width="346" height="12" fill="url(#vbBlueGrad)" />
                <rect x="26" y="121" width="346" height="2.8" fill="url(#vbSaffronGrad)" />
                <rect x="26" y="144" width="346" height="14" fill="url(#vbSkirtGrad)" />
                <rect x="26" y="60" width="14" height="96" fill="url(#vbBlueGrad)" />
              </g>
              <rect x="26" y="60" width="346" height="96" rx="11" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />
              {[52, 108, 164, 220, 276].map((wx) => (
                <g key={`c4w-${wx}`}>
                  <rect x={wx} y="81" width="46" height="31" rx="5" fill="url(#vbGlassGrad)" />
                  <path d={`M${wx + 4} 111 L${wx + 18} 82 H${wx + 28} L${wx + 14} 111 Z`} fill="url(#vbSheenGrad)" />
                  <rect x={wx} y="81" width="46" height="31" rx="5" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
                </g>
              ))}
              <rect x="334" y="75" width="28" height="72" rx="3" fill="#E6EEFF" stroke="#B2C4E8" strokeWidth="1" />
              <rect x="342" y="82" width="12" height="30" rx="3" fill="url(#vbGlassGrad)" />
              <line x1="348" y1="75" x2="348" y2="147" stroke="#9AAED8" strokeWidth="0.9" />

              {/* === TWO ADDED MIDDLE COACHES (Coach 3 & Coach 2 with Pantograph) === */}
              {MIDDLE_COACHES.map((coach) => {
                const clipId = coach.id === 'coach-3' ? 'url(#clipCoach3)' : 'url(#clipCoach2)';
                const vx = coach.x - 21;
                return (
                  <g key={coach.id}>
                    {/* Vestibule gangway connector */}
                    <rect x={vx} y="70" width="22" height="80" fill="#1F2847" />
                    <line x1={vx + 5} y1="70" x2={vx + 5} y2="150" stroke="#364470" strokeWidth="2" />
                    <line x1={vx + 11} y1="70" x2={vx + 11} y2="150" stroke="#364470" strokeWidth="2" />
                    <line x1={vx + 17} y1="70" x2={vx + 17} y2="150" stroke="#364470" strokeWidth="2" />
                    <rect x={vx} y="143" width="22" height="6" fill="#141A30" />

                    {/* Roof AC pod or pantograph */}
                    {coach.hasAc && (
                      <rect x={coach.x + 124} y="52" width="106" height="9" rx="4" fill="#E3ECFF" stroke="#B7C8EB" strokeWidth="1" />
                    )}
                    {coach.hasPanto && (
                      <g className="vb-pantograph">
                        <rect x={coach.x + 204} y="51" width="52" height="9" rx="3" fill="#465278" />
                        <path
                          d={`M${coach.x + 216} 52 L${coach.x + 246} 28 L${coach.x + 218} 10`}
                          stroke="#DDE7FF"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={`M${coach.x + 244} 52 L${coach.x + 214} 28 L${coach.x + 242} 10`}
                          stroke="#AEBFE6"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <rect x={coach.x + 200} y="7" width="60" height="4" rx="2" fill="#FFFFFF" />
                        <circle
                          className="vb-panto-spark"
                          cx={coach.x + 230}
                          cy="8"
                          r="4"
                          fill="#D4F0FF"
                          filter="url(#vbLightGlow)"
                        />
                      </g>
                    )}

                    {/* Coach shell */}
                    <g clipPath={clipId}>
                      <rect x={coach.x} y="60" width="346" height="96" rx="9" fill="url(#vbBodyGrad)" />
                      <rect x={coach.x} y="60" width="346" height="8" fill="#1F48C7" />
                      <rect x={coach.x} y="77" width="346" height="39" fill="#1E2C52" />
                      <rect x={coach.x} y="124" width="346" height="12" fill="url(#vbBlueGrad)" />
                      <rect x={coach.x} y="121" width="346" height="2.8" fill="url(#vbSaffronGrad)" />
                      <rect x={coach.x} y="144" width="346" height="14" fill="url(#vbSkirtGrad)" />
                    </g>
                    <rect
                      x={coach.x}
                      y="60"
                      width="346"
                      height="96"
                      rx="9"
                      stroke="rgba(255,255,255,0.85)"
                      strokeWidth="1.2"
                    />

                    {/* Left & Right plug doors + 4 panoramic windows */}
                    <rect x={coach.x + 12} y="75" width="28" height="72" rx="3" fill="#E6EEFF" stroke="#B2C4E8" strokeWidth="1" />
                    <rect x={coach.x + 20} y="82" width="12" height="30" rx="3" fill="url(#vbGlassGrad)" />
                    <line x1={coach.x + 26} y1="75" x2={coach.x + 26} y2="147" stroke="#9AAED8" strokeWidth="0.9" />

                    {[54, 110, 166, 222].map((offset) => {
                      const wx = coach.x + offset;
                      return (
                        <g key={`${coach.id}-w-${offset}`}>
                          <rect x={wx} y="81" width="46" height="31" rx="5" fill="url(#vbGlassGrad)" />
                          <path d={`M${wx + 4} 111 L${wx + 18} 82 H${wx + 28} L${wx + 14} 111 Z`} fill="url(#vbSheenGrad)" />
                          <rect x={wx} y="81" width="46" height="31" rx="5" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
                        </g>
                      );
                    })}

                    <rect x={coach.x + 306} y="75" width="28" height="72" rx="3" fill="#E6EEFF" stroke="#B2C4E8" strokeWidth="1" />
                    <rect x={coach.x + 314} y="82" width="12" height="30" rx="3" fill="url(#vbGlassGrad)" />
                    <line x1={coach.x + 320} y1="75" x2={coach.x + 320} y2="147" stroke="#9AAED8" strokeWidth="0.9" />
                  </g>
                );
              })}

              {/* Vestibule before Lead Coach */}
              <rect x="1103" y="70" width="22" height="80" fill="#1F2847" />
              <line x1="1108" y1="70" x2="1108" y2="150" stroke="#364470" strokeWidth="2" />
              <line x1="1114" y1="70" x2="1114" y2="150" stroke="#364470" strokeWidth="2" />
              <line x1="1120" y1="70" x2="1120" y2="150" stroke="#364470" strokeWidth="2" />
              <rect x="1103" y="143" width="22" height="6" fill="#141A30" />

              {/* === LEAD COACH (Coach 1 — Aerodynamic Nose) === */}
              <rect x="1178" y="52" width="118" height="9" rx="4" fill="#E3ECFF" stroke="#B7C8EB" strokeWidth="1" />
              <rect x="1200" y="55" width="22" height="3" rx="1.5" fill="#9BB0DB" />
              <rect x="1230" y="55" width="22" height="3" rx="1.5" fill="#9BB0DB" />
              <rect x="1260" y="55" width="22" height="3" rx="1.5" fill="#9BB0DB" />

              <g clipPath="url(#clipLeadCoach)">
                <path
                  d="M1134 60 H1358 C1426 60 1488 90 1538 130 Q1554 142 1548 151 Q1542 156 1518 156 H1134 Q1124 156 1124 146 V70 Q1124 60 1134 60 Z"
                  fill="url(#vbBodyGrad)"
                />
                <path d="M1124 60 H1378 L1370 68 H1124 Z" fill="#1F48C7" />
                <rect x="1124" y="77" width="262" height="39" fill="#1E2C52" />
                <path d="M1124 124 H1404 L1482 144 H1124 Z" fill="url(#vbBlueGrad)" />
                <path
                  d="M1418 68 C1466 80 1512 108 1556 146 L1492 158 C1462 132 1430 112 1398 106 Z"
                  fill="url(#vbBlueGrad)"
                />
                <path
                  d="M1124 121 H1404 C1430 121 1458 112 1484 94"
                  stroke="url(#vbSaffronGrad)"
                  strokeWidth="3"
                  fill="none"
                />
                <rect x="1124" y="144" width="430" height="14" fill="url(#vbSkirtGrad)" />
                <path d="M1506 144 L1552 146 L1544 160 H1498 Z" fill="#162A6E" />
              </g>
              <path
                d="M1134 60 H1358 C1426 60 1488 90 1538 130 Q1554 142 1548 151 Q1542 156 1518 156 H1134 Q1124 156 1124 146 V70 Q1124 60 1134 60 Z"
                stroke="rgba(255,255,255,0.88)"
                strokeWidth="1.25"
              />

              <rect x="1138" y="75" width="28" height="72" rx="3" fill="#E6EEFF" stroke="#B2C4E8" strokeWidth="1" />
              <rect x="1146" y="82" width="12" height="30" rx="3" fill="url(#vbGlassGrad)" />
              <line x1="1152" y1="75" x2="1152" y2="147" stroke="#9AAED8" strokeWidth="0.9" />

              {[1178, 1234, 1290].map((wx) => (
                <g key={`c1w-${wx}`}>
                  <rect x={wx} y="81" width="46" height="31" rx="5" fill="url(#vbGlassGrad)" />
                  <path d={`M${wx + 4} 111 L${wx + 18} 82 H${wx + 28} L${wx + 14} 111 Z`} fill="url(#vbSheenGrad)" />
                  <rect x={wx} y="81" width="46" height="31" rx="5" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
                </g>
              ))}

              <path
                d="M1350 79 H1376 L1390 110 H1350 Z"
                fill="url(#vbGlassGrad)"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="0.9"
              />
              <path d="M1354 109 L1364 80 H1372 L1362 109 Z" fill="url(#vbSheenGrad)" />

              <path
                d="M1384 71 C1422 73 1458 90 1488 114 L1424 114 C1408 114 1394 104 1386 88 Z"
                fill="url(#vbGlassGrad)"
                stroke="rgba(255,255,255,0.34)"
                strokeWidth="1"
              />
              <path
                d="M1398 76 C1418 80 1436 90 1450 104 L1434 104 C1422 92 1406 84 1392 80 Z"
                fill="url(#vbSheenGrad)"
              />
              <line x1="1444" y1="112" x2="1416" y2="82" stroke="#080D1C" strokeWidth="2.2" strokeLinecap="round" />

              <text
                x="1348"
                y="134"
                fill="#FFFFFF"
                fontSize="8"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="0.8"
              >
                IR 22436
              </text>

              <g filter="url(#vbLightGlow)">
                <ellipse cx="1518" cy="133" rx="10" ry="4.5" transform="rotate(18 1518 133)" fill="#FFFFFF" />
                <ellipse cx="1518" cy="133" rx="5.5" ry="2.2" transform="rotate(18 1518 133)" fill="#FFF7D6" />
                <path d="M1492 119 L1528 131" stroke="#E8F3FF" strokeWidth="2.2" strokeLinecap="round" />
              </g>

              <rect x="1534" y="148" width="14" height="3.5" rx="1.5" fill="#9EB0D8" />

              {/* === BOGIES & ROTATING WHEELS (8 bogies / 16 wheels across 4 coaches) === */}
              {[86, 266, 452, 632, 818, 998, 1176, 1382].map((bx) => (
                <g key={`bogie-${bx}`}>
                  <rect x={bx - 8} y="152" width="76" height="12" rx="4" fill="#273152" />
                  <rect x={bx + 12} y="155" width="36" height="6" rx="2" fill="#3D4C78" />
                  {[bx + 10, bx + 50].map((cx) => (
                    <g key={`wheel-${cx}`} className="vb-wheel" style={{ transformOrigin: `${cx}px 168px` }}>
                      <circle cx={cx} cy="168" r="12" fill="url(#vbWheelGrad)" stroke="#161C30" strokeWidth="2" />
                      <circle cx={cx} cy="168" r="5" fill="#D2DDF7" />
                      <line x1={cx - 8} y1="168" x2={cx + 8} y2="168" stroke="#1E2744" strokeWidth="1.8" />
                      <line x1={cx} y1="160" x2={cx} y2="176" stroke="#1E2744" strokeWidth="1.8" />
                    </g>
                  ))}
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Animated railway track & sleepers */}
        <div className="vb-railbed">
          <div className="vb-rail__steel" />
          <div className="vb-rail__sleepers" />
        </div>
      </div>

      {/* Bottom glass card UI */}
      <footer className="vb-loader__bottom">
        <div className="vb-loader__title-row">
          <h2 className="vb-loader__title">INDIAN RAILWAYS</h2>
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
