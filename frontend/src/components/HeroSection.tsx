import { useState } from 'react';
import { ArrowRight, QrCode, ShieldCheck, WifiOff } from 'lucide-react';
import './HeroSection.css';

interface HeroSectionProps {
  onOpenDashboard: () => void;
  onOpenScanner: () => void;
}

export default function HeroSection({ onOpenDashboard, onOpenScanner }: HeroSectionProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: px * 10, y: py * 6 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <section
      className="hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Full-bleed 3D Vande Bharat Studio Render */}
      <div className="hero__media" aria-hidden="true">
        <img
          src="/images/vande-bharat-hero.jpg"
          alt="3D studio render of India's Vande Bharat Express"
          className="hero__img"
          style={{
            transform: `scale(1.06) translate3d(${-tilt.x}px, ${-tilt.y}px, 0)`,
          }}
        />
        <div className="hero__scrim" />
      </div>

      <div className="container hero__content">
        <div className="hero__copy">
          <p className="hero__eyebrow mono">
            INDIAN RAILWAYS • AC COACH ASSET PROTECTION
          </p>
          <h1 className="hero__title">
            Stop ₹104 Crore in Linen Theft Without Slowing a Single Train.
          </h1>
          <p className="hero__subtitle">
            An offline-first tracking suite pairing sealed-bag QR handout with
            RFID-ready asset checks, privacy-masked berth lists, and automated
            30-minute GPS geofence alerts — built for Vande Bharat &amp; AC coaches.
          </p>

          <div className="hero__cta">
            <button
              type="button"
              id="hero-open-dashboard-btn"
              className="btn btn-primary"
              onClick={onOpenDashboard}
            >
              Open Live Dashboard
              <ArrowRight size={17} />
            </button>
            <button
              type="button"
              id="hero-scan-qr-btn"
              className="btn btn-secondary"
              onClick={onOpenScanner}
            >
              <QrCode size={17} />
              Launch QR Scanner
            </button>
          </div>

          <div className="hero__trust">
            <span>
              <ShieldCheck size={15} />
              Berth-Only Masked UI
            </span>
            <span>
              <WifiOff size={15} />
              Works in Zero-Network Zones
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Metric Strip */}
      <div className="container hero__metrics-wrap">
        <div className="hero__metrics">
          <div className="hero__metric">
            <span className="hero__metric-val">1.27 Cr</span>
            <span className="hero__metric-label">Bedroll items stolen (2022–26 RTI)</span>
          </div>
          <div className="hero__metric">
            <span className="hero__metric-val">₹104.5 Cr</span>
            <span className="hero__metric-label">Reported loss across 54 divisions</span>
          </div>
          <div className="hero__metric">
            <span className="hero__metric-val">67%</span>
            <span className="hero__metric-label">Concentrated in 10 hotspot divisions</span>
          </div>
          <div className="hero__metric">
            <span className="hero__metric-val">₹63–73 Cr</span>
            <span className="hero__metric-label">Realistic 4-yr savings at 60–70% cut</span>
          </div>
        </div>
      </div>
    </section>
  );
}
