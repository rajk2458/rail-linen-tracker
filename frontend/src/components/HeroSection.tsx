import { ArrowRight, Lock, QrCode, WifiOff } from 'lucide-react';
import './HeroSection.css';

interface HeroSectionProps {
  onOpenDashboard: () => void;
  onOpenScanner: () => void;
  onOpenInfo: () => void;
}

export default function HeroSection({
  onOpenDashboard,
  onOpenScanner,
  onOpenInfo,
}: HeroSectionProps) {
  return (
    <section className="hero">
      <div className="container hero__content">
        <div className="hero__card">
          <div className="hero__pills">
            <span className="hero__chip mono">
              <Lock size={12} /> Masked UI
            </span>
            <span className="hero__chip mono">
              <WifiOff size={12} /> Offline GPS
            </span>
          </div>

          <h1 className="hero__title">Smart Linen. Zero Theft.</h1>
          <p className="hero__subtitle">
            Real-time QR &amp; RFID asset control for Indian Railways AC coaches.
          </p>

          <div className="hero__cta">
            <button
              type="button"
              id="hero-open-dashboard-btn"
              className="btn btn-primary"
              onClick={onOpenDashboard}
            >
              Open Dashboard
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              id="hero-scan-qr-btn"
              className="btn btn-secondary"
              onClick={onOpenScanner}
            >
              <QrCode size={16} />
              Scan QR
            </button>
            <button
              type="button"
              id="hero-open-info-btn"
              className="btn btn-ghost"
              onClick={onOpenInfo}
            >
              View Info →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
