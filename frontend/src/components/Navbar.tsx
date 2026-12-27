import { FileWarning, Home, Info, LayoutDashboard, QrCode, TrainFront, Wifi, WifiOff } from 'lucide-react';
import type { AppView } from '../types';
import './Navbar.css';

interface NavbarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenScanner: () => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  pendingSyncCount: number;
  openReportCount: number;
}

export default function Navbar({
  activeView,
  onChangeView,
  onOpenScanner,
  isOffline,
  onToggleOffline,
  pendingSyncCount,
  openReportCount,
}: NavbarProps) {
  return (
    <>
      <header className="navbar">
        <div className="container navbar__inner">
          <button
            type="button"
            className="navbar__brand"
            onClick={() => onChangeView('home')}
            id="nav-brand-btn"
          >
            <span className="navbar__logo">
              <TrainFront size={19} />
            </span>
            <span className="navbar__brand-text">
              <strong>RailLinen</strong>
              <span className="navbar__brand-sub">Indian Railways</span>
            </span>
          </button>

          {/* Desktop centered pill navigation (Intro removed, Info & Report added) */}
          <nav className="navbar__links" aria-label="Main navigation">
            <button
              type="button"
              id="nav-home-btn"
              className={`navbar__link ${activeView === 'home' ? 'is-active' : ''}`}
              onClick={() => onChangeView('home')}
            >
              Overview
            </button>
            <button
              type="button"
              id="nav-dashboard-btn"
              className={`navbar__link ${activeView === 'dashboard' ? 'is-active' : ''}`}
              onClick={() => onChangeView('dashboard')}
            >
              <LayoutDashboard size={15} />
              Dashboard
            </button>
            <button
              type="button"
              id="nav-info-btn"
              className={`navbar__link ${activeView === 'info' ? 'is-active' : ''}`}
              onClick={() => onChangeView('info')}
            >
              <Info size={15} />
              Info
            </button>
            <button
              type="button"
              id="nav-report-btn"
              className={`navbar__link ${activeView === 'report' ? 'is-active' : ''}`}
              onClick={() => onChangeView('report')}
            >
              <FileWarning size={15} />
              Report
              {openReportCount > 0 && (
                <span className="navbar__count-dot mono">{openReportCount}</span>
              )}
            </button>
          </nav>

          <div className="navbar__actions">
            <button
              type="button"
              id="nav-offline-toggle"
              className={`navbar__status ${isOffline ? 'is-offline' : 'is-online'}`}
              onClick={onToggleOffline}
              title="Toggle offline mode"
            >
              {isOffline ? <WifiOff size={14} /> : <Wifi size={14} />}
              <span>{isOffline ? 'Offline' : 'Online'}</span>
              {pendingSyncCount > 0 && (
                <span className="navbar__sync-dot mono">{pendingSyncCount}</span>
              )}
            </button>

            <button
              type="button"
              id="nav-scan-qr-btn"
              className="btn btn-primary btn-sm navbar__scan-desktop"
              onClick={onOpenScanner}
            >
              <QrCode size={15} />
              <span>Scan QR</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile floating glass bottom dock (Home, Dashboard, Scan QR, Info, Report) */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button
          type="button"
          id="mobile-nav-home-btn"
          className={`mobile-nav__item ${activeView === 'home' ? 'is-active' : ''}`}
          onClick={() => onChangeView('home')}
        >
          <Home size={18} />
          <span>Home</span>
        </button>
        <button
          type="button"
          id="mobile-nav-dashboard-btn"
          className={`mobile-nav__item ${activeView === 'dashboard' ? 'is-active' : ''}`}
          onClick={() => onChangeView('dashboard')}
        >
          <LayoutDashboard size={18} />
          <span>Dash</span>
        </button>
        <button
          type="button"
          id="mobile-nav-scan-btn"
          className="mobile-nav__item mobile-nav__scan"
          onClick={onOpenScanner}
        >
          <span className="mobile-nav__scan-ring">
            <QrCode size={19} />
          </span>
          <span>Scan</span>
        </button>
        <button
          type="button"
          id="mobile-nav-info-btn"
          className={`mobile-nav__item ${activeView === 'info' ? 'is-active' : ''}`}
          onClick={() => onChangeView('info')}
        >
          <Info size={18} />
          <span>Info</span>
        </button>
        <button
          type="button"
          id="mobile-nav-report-btn"
          className={`mobile-nav__item ${activeView === 'report' ? 'is-active' : ''}`}
          onClick={() => onChangeView('report')}
        >
          <FileWarning size={18} />
          <span>Report</span>
        </button>
      </nav>
    </>
  );
}
