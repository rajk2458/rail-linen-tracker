import { TrainFront } from 'lucide-react';

interface FooterProps {
  onNavigateDashboard: () => void;
  onReplayLoader: () => void;
}

export default function Footer({ onNavigateDashboard, onReplayLoader }: FooterProps) {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-subtle)',
        background: 'var(--bg-surface)',
        padding: '32px 0',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
          <TrainFront size={17} color="var(--brand-blue)" />
          <span>
            <strong style={{ color: 'var(--text-primary)' }}>RailLinen</strong> — Open prototype for Indian Railways AC coach bedroll tracking.
          </span>
        </div>

        <div style={{ display: 'flex', gap: '18px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          <button type="button" onClick={onNavigateDashboard} style={{ color: 'var(--text-secondary)' }}>
            Dashboard
          </button>
          <button type="button" onClick={onReplayLoader} style={{ color: 'var(--text-secondary)' }}>
            Replay Bubble Intro
          </button>
          <span className="mono">Data: RTI 2022–26</span>
        </div>
      </div>
    </footer>
  );
}
