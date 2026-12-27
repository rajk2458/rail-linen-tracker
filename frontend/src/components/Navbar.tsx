import { LayoutDashboard, QrCode, RotateCcw, TrainFront, Wifi, WifiOff } from 'lucide-react';
import type { AppView } from '../types';
import './Navbar.css';

interface NavbarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenScanner: () => void;
  onReplayLoader: () => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  pendingSyncCount: number;
}

export default function Navbar({
  activeView,
  onChangeView,
  onOpenScanner,
  onReplayLoader,
  isOffline,
  onToggleOffline,
  pendingSyncCount,
}: NavbarProps) {
  return (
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
            <span className="navbar__brand-sub">Vande Bharat Suite</span>
          </span>
        </button>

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
            id="nav-replay-btn"
            className="navbar__link"
            onClick={onReplayLoader}
            title="Replay Vande Bharat Bubble Intro"
          >
            <RotateCcw size={14} />
            <span className="hide-mobile">Bubble Intro</span>
          </button>
        </nav>

        <div className="navbar__actions">
          <button
            type="button"
            id="nav-offline-toggle"
            className={`navbar__status ${isOffline ? 'is-offline' : 'is-online'}`}
            onClick={onToggleOffline}
            title="Toggle offline mode to test dead-zone behavior"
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
            className="btn btn-primary btn-sm"
            onClick={onOpenScanner}
          >
            <QrCode size={15} />
            <span>Scan QR</span>
          </button>
        </div>
      </div>
    </header>
  );
}
