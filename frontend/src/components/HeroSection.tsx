import { ArrowRight, Lock, QrCode, WifiOff } from 'lucide-react';
import './HeroSection.css';

interface HeroSectionProps {
  onOpenDashboard: () => void;
  onOpenScanner: () => void;
}

export default function HeroSection({ onOpenDashboard, onOpenScanner }: HeroSectionProps) {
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
            Real-time QR &amp; RFID asset control built for Vande Bharat &amp; AC coaches.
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
          </div>
        </div>
      </div>

      {/* Clean floating KPI glass pills */}
      <div className="container hero__metrics-wrap">
        <div className="hero__metrics">
          <div className="hero__metric">
            <span className="hero__metric-val">1.27 Cr</span>
            <span className="hero__metric-label">Items Lost</span>
          </div>
          <div className="hero__metric">
            <span className="hero__metric-val">₹104.5 Cr</span>
            <span className="hero__metric-label">4-Year Loss</span>
          </div>
          <div className="hero__metric">
            <span className="hero__metric-val">67%</span>
            <span className="hero__metric-label">Top 10 Zones</span>
          </div>
          <div className="hero__metric">
            <span className="hero__metric-val">₹73 Cr</span>
            <span className="hero__metric-label">Potential Save</span>
          </div>
        </div>
      </div>
    </section>
  );
}
