import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import './VandeBharatBubbleLoader.css';

interface VandeBharatBubbleLoaderProps {
  onComplete: () => void;
  isReplay?: boolean;
}

/**
 * Secondary slipstream bubbles positioned strictly behind & around the moving train
 * so the Vande Bharat body remains 100% sharp and unobstructed.
 */
const SLIPSTREAM_BUBBLES = [
  { id: 'sb-1', left: '1%', top: '28%', size: 8, delay: '0s', dur: '2.1s' },
  { id: 'sb-2', left: '-4%', top: '42%', size: 13, delay: '0.35s', dur: '2.5s' },
  { id: 'sb-3', left: '-9%', top: '58%', size: 7, delay: '0.7s', dur: '1.9s' },
  { id: 'sb-4', left: '-14%', top: '34%', size: 11, delay: '0.95s', dur: '2.3s' },
  { id: 'sb-5', left: '-18%', top: '50%', size: 6, delay: '1.2s', dur: '2.0s' },
  { id: 'sb-6', left: '-2%', top: '70%', size: 9, delay: '0.5s', dur: '2.2s' },
  { id: 'sb-7', left: '16%', top: '16%', size: 6, delay: '0.8s', dur: '2.6s' },
  { id: 'sb-8', left: '42%', top: '14%', size: 7, delay: '1.4s', dur: '2.8s' },
  { id: 'sb-9', left: '-7%', top: '22%', size: 10, delay: '1.1s', dur: '2.4s' },
  { id: 'sb-10', left: '-12%', top: '66%', size: 8, delay: '0.2s', dur: '2.35s' },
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

  // Auto-advance loading progress (~3.6s) unless paused for interactive preview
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
      aria-label="Loading RailLinen Vande Bharat Express"
    >
      {/* Top branding bar (preserved) */}
      <header className="vb-loader__top">
        <div className="vb-loader__brand">
          <span className="vb-loader__dot" />
          <span className="mono">RAILLINEN • 22436</span>
        </div>
        <span className="vb-loader__hint">
          <Sparkles size={14} />
          High-Speed Express • 160 km/h
        </span>
      </header>

      {/* Central realistic Vande Bharat Express animation stage */}
      <div className="vb-loader__stage" aria-hidden="true">
        {/* Soft horizontal ambient blue-white glow aligned behind the train */}
        <div className="vb-stage__ambient" />

        {/* Moving Vande Bharat Express + slipstream trail */}
        <div className="vb-track-corridor">
          {/* Overhead catenary wire & passing masts aligned to pantograph height */}
          <div className="vb-catenary">
            <div className="vb-catenary__wire" />
            <div className="vb-catenary__masts" />
          </div>

          <div className="vb-train-runner">
            {/* Soft blue-white aura around the train */}
            <div className="vb-train__aura" />

            {/* Subtle horizontal motion-blur trail behind the train */}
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

            {/* Realistic Ground Shadow beneath the train */}
            <div className="vb-train__shadow" />

            {/* Lightweight, crisp SVG Vande Bharat Express (facing right) */}
            <svg
              className="vb-train__svg"
              viewBox="0 0 920 198"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* Pearl-white aerodynamic body gradient */}
                <linearGradient id="vbBodyGrad" x1="0" y1="54" x2="0" y2="158" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="60%" stopColor="#F2F6FF" />
                  <stop offset="100%" stopColor="#D3DDF5" />
                </linearGradient>

                {/* Iconic Vande Bharat royal blue livery */}
                <linearGradient id="vbBlueGrad" x1="0" y1="60" x2="0" y2="158" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2654D8" />
                  <stop offset="55%" stopColor="#1A3BA8" />
                  <stop offset="100%" stopColor="#122773" />
                </linearGradient>

                {/* Dark tinted panoramic window glass */}
                <linearGradient id="vbGlassGrad" x1="0" y1="78" x2="0" y2="112" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0E1730" />
                  <stop offset="48%" stopColor="#1B2E5E" />
                  <stop offset="100%" stopColor="#0B1224" />
                </linearGradient>

                {/* Diagonal specular sheen inside windows */}
                <linearGradient id="vbSheenGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
                  <stop offset="50%" stopColor="#BFD9FF" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>

                {/* Saffron / coral signature pinstripe */}
                <linearGradient id="vbSaffronGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FF7A29" />
                  <stop offset="65%" stopColor="#FF542E" />
                  <stop offset="100%" stopColor="#FF8A3D" />
                </linearGradient>

                {/* Volumetric LED headlight beam */}
                <linearGradient id="vbBeamGrad" x1="780" y1="138" x2="920" y2="138" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.88" />
                  <stop offset="28%" stopColor="#CFE6FF" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>

                {/* Underframe dark slate skirt */}
                <linearGradient id="vbSkirtGrad" x1="0" y1="146" x2="0" y2="164" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#354066" />
                  <stop offset="100%" stopColor="#1A213A" />
                </linearGradient>

                {/* Wheel metal */}
                <radialGradient id="vbWheelGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#C8D4F0" />
                  <stop offset="50%" stopColor="#5C688A" />
                  <stop offset="100%" stopColor="#252C44" />
                </radialGradient>

                {/* Soft headlight glow filter */}
                <filter id="vbLightGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Clip paths so livery bands hug rounded coach shapes cleanly */}
                <clipPath id="clipRearCoach">
                  <rect x="26" y="60" width="346" height="96" rx="11" />
                </clipPath>
                <clipPath id="clipLeadCoach">
                  <path d="M402 60 H626 C694 60 756 90 806 130 Q822 142 816 151 Q810 156 786 156 H402 Q392 156 392 146 V70 Q392 60 402 60 Z" />
                </clipPath>
              </defs>

              {/* Volumetric forward headlight cone */}
              <polygon
                className="vb-headlight-beam"
                points="794,126 920,96 920,174 794,144"
                fill="url(#vbBeamGrad)"
              />

              {/* Subtle roof pantograph (Coach 2) */}
              <g className="vb-pantograph">
                <rect x="230" y="51" width="52" height="9" rx="3" fill="#465278" />
                <path
                  d="M242 52 L272 28 L244 10"
                  stroke="#DDE7FF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M270 52 L240 28 L268 10"
                  stroke="#AEBFE6"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Contact collector shoe touching overhead wire */}
                <rect x="226" y="7" width="60" height="4" rx="2" fill="#FFFFFF" />
                {/* Delicate pale-blue contact spark glint */}
                <circle className="vb-panto-spark" cx="256" cy="8" r="4" fill="#D4F0FF" filter="url(#vbLightGlow)" />
              </g>

              {/* Roof AC Pods */}
              <rect x="78" y="52" width="94" height="9" rx="4" fill="#E3ECFF" stroke="#B7C8EB" strokeWidth="1" />
              <rect x="446" y="52" width="118" height="9" rx="4" fill="#E3ECFF" stroke="#B7C8EB" strokeWidth="1" />
              <rect x="468" y="55" width="22" height="3" rx="1.5" fill="#9BB0DB" />
              <rect x="498" y="55" width="22" height="3" rx="1.5" fill="#9BB0DB" />
              <rect x="528" y="55" width="22" height="3" rx="1.5" fill="#9BB0DB" />

              {/* === REAR COACH (Coach 2) === */}
              <g clipPath="url(#clipRearCoach)">
                <rect x="26" y="60" width="346" height="96" rx="11" fill="url(#vbBodyGrad)" />
                {/* Top subtle roof blue trim */}
                <rect x="26" y="60" width="346" height="8" fill="#1F48C7" />
                {/* Window ribbon band background */}
                <rect x="26" y="77" width="346" height="39" fill="#1E2C52" />
                {/* Iconic blue lower side stripe */}
                <rect x="26" y="124" width="346" height="12" fill="url(#vbBlueGrad)" />
                {/* Crisp saffron/coral accent line */}
                <rect x="26" y="121" width="346" height="2.8" fill="url(#vbSaffronGrad)" />
                {/* Dark skirt bottom */}
                <rect x="26" y="144" width="346" height="14" fill="url(#vbSkirtGrad)" />
                {/* Rear edge royal blue end cap */}
                <rect x="26" y="60" width="14" height="96" fill="url(#vbBlueGrad)" />
              </g>
              {/* Soft specular outline around Coach 2 */}
              <rect x="26" y="60" width="346" height="96" rx="11" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />

              {/* Coach 2 panoramic windows */}
              {[52, 108, 164, 220, 276].map((wx) => (
                <g key={`rw-${wx}`}>
                  <rect x={wx} y="81" width="46" height="31" rx="5" fill="url(#vbGlassGrad)" />
                  <path d={`M${wx + 4} 111 L${wx + 18} 82 H${wx + 28} L${wx + 14} 111 Z`} fill="url(#vbSheenGrad)" />
                  <rect x={wx} y="81" width="46" height="31" rx="5" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
                </g>
              ))}
              {/* Coach 2 automatic plug door */}
              <rect x="334" y="75" width="28" height="72" rx="3" fill="#E6EEFF" stroke="#B2C4E8" strokeWidth="1" />
              <rect x="342" y="82" width="12" height="30" rx="3" fill="url(#vbGlassGrad)" />
              <line x1="348" y1="75" x2="348" y2="147" stroke="#9AAED8" strokeWidth="0.9" />

              {/* === VESTIBULE GANGWAY CONNECTOR === */}
              <rect x="371" y="70" width="22" height="80" fill="#1F2847" />
              <line x1="376" y1="70" x2="376" y2="150" stroke="#364470" strokeWidth="2" />
              <line x1="382" y1="70" x2="382" y2="150" stroke="#364470" strokeWidth="2" />
              <line x1="388" y1="70" x2="388" y2="150" stroke="#364470" strokeWidth="2" />
              <rect x="371" y="143" width="22" height="6" fill="#141A30" />

              {/* === LEAD COACH (Coach 1 — Aerodynamic Vande Bharat Nose) === */}
              <g clipPath="url(#clipLeadCoach)">
                <path
                  d="M402 60 H626 C694 60 756 90 806 130 Q822 142 816 151 Q810 156 786 156 H402 Q392 156 392 146 V70 Q392 60 402 60 Z"
                  fill="url(#vbBodyGrad)"
                />
                {/* Top subtle roof blue trim */}
                <path d="M392 60 H646 L638 68 H392 Z" fill="#1F48C7" />
                {/* Passenger window ribbon band */}
                <rect x="392" y="77" width="262" height="39" fill="#1E2C52" />
                {/* Signature Vande Bharat blue lower stripe tapering cleanly into nose mask */}
                <path
                  d="M392 124 H672 L750 144 H392 Z"
                  fill="url(#vbBlueGrad)"
                />
                {/* Sweeping aerodynamic nose mask */}
                <path
                  d="M686 68 C734 80 780 108 824 146 L760 158 C730 132 698 112 666 106 Z"
                  fill="url(#vbBlueGrad)"
                />
                {/* Crisp saffron/coral signature line running across waist & up the nose */}
                <path
                  d="M392 121 H672 C698 121 726 112 752 94"
                  stroke="url(#vbSaffronGrad)"
                  strokeWidth="3"
                  fill="none"
                />
                {/* Dark skirt bottom */}
                <rect x="392" y="144" width="430" height="14" fill="url(#vbSkirtGrad)" />
                {/* Front cowcatcher contour */}
                <path d="M774 144 L820 146 L812 160 H766 Z" fill="#162A6E" />
              </g>
              {/* Soft specular outline around Lead Coach */}
              <path
                d="M402 60 H626 C694 60 756 90 806 130 Q822 142 816 151 Q810 156 786 156 H402 Q392 156 392 146 V70 Q392 60 402 60 Z"
                stroke="rgba(255,255,255,0.88)"
                strokeWidth="1.25"
              />

              {/* Lead Coach automatic plug door */}
              <rect x="406" y="75" width="28" height="72" rx="3" fill="#E6EEFF" stroke="#B2C4E8" strokeWidth="1" />
              <rect x="414" y="82" width="12" height="30" rx="3" fill="url(#vbGlassGrad)" />
              <line x1="420" y1="75" x2="420" y2="147" stroke="#9AAED8" strokeWidth="0.9" />

              {/* Lead Coach panoramic passenger windows */}
              {[446, 502, 558].map((wx) => (
                <g key={`lw-${wx}`}>
                  <rect x={wx} y="81" width="46" height="31" rx="5" fill="url(#vbGlassGrad)" />
                  <path d={`M${wx + 4} 111 L${wx + 18} 82 H${wx + 28} L${wx + 14} 111 Z`} fill="url(#vbSheenGrad)" />
                  <rect x={wx} y="81" width="46" height="31" rx="5" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
                </g>
              ))}

              {/* Cab side pilot window */}
              <path
                d="M618 79 H644 L658 110 H618 Z"
                fill="url(#vbGlassGrad)"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="0.9"
              />
              <path d="M622 109 L632 80 H640 L630 109 Z" fill="url(#vbSheenGrad)" />

              {/* Iconic wraparound Vande Bharat cockpit windshield */}
              <path
                d="M652 71 C690 73 726 90 756 114 L692 114 C676 114 662 104 654 88 Z"
                fill="url(#vbGlassGrad)"
                stroke="rgba(255,255,255,0.34)"
                strokeWidth="1"
              />
              {/* Windshield specular glass highlight */}
              <path
                d="M666 76 C686 80 704 90 718 104 L702 104 C690 92 674 84 660 80 Z"
                fill="url(#vbSheenGrad)"
              />
              {/* Windshield wiper blade */}
              <line x1="712" y1="112" x2="684" y2="82" stroke="#080D1C" strokeWidth="2.2" strokeLinecap="round" />

              {/* Tiny livery train badge */}
              <text
                x="616"
                y="134"
                fill="#FFFFFF"
                fontSize="8"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="0.8"
              >
                VB 22436
              </text>

              {/* Glowing LED Headlight cluster */}
              <g filter="url(#vbLightGlow)">
                <ellipse cx="786" cy="133" rx="10" ry="4.5" transform="rotate(18 786 133)" fill="#FFFFFF" />
                <ellipse cx="786" cy="133" rx="5.5" ry="2.2" transform="rotate(18 786 133)" fill="#FFF7D6" />
                {/* Accent DRL slash */}
                <path
                  d="M760 119 L796 131"
                  stroke="#E8F3FF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>

              {/* Small front coupler seam */}
              <rect x="802" y="148" width="14" height="3.5" rx="1.5" fill="#9EB0D8" />

              {/* === BOGIES & ROTATING WHEELS === */}
              {[86, 266, 444, 650].map((bx) => (
                <g key={`bogie-${bx}`}>
                  {/* Bogie housing frame */}
                  <rect x={bx - 8} y="152" width="76" height="12" rx="4" fill="#273152" />
                  <rect x={bx + 12} y="155" width="36" height="6" rx="2" fill="#3D4C78" />
                  {/* Twin wheelsets */}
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

        {/* Animated railway track & fast-scrolling sleepers */}
        <div className="vb-railbed">
          <div className="vb-rail__steel" />
          <div className="vb-rail__sleepers" />
        </div>
      </div>

      {/* Bottom glass card UI (preserved identically) */}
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
