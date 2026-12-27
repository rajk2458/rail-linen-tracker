import { TrainFront } from 'lucide-react';

interface FooterProps {
  onNavigateDashboard: () => void;
  onReplayLoader: () => void;
}

export default function Footer({ onNavigateDashboard, onReplayLoader }: FooterProps) {
  return (
    <footer
      style={{
        padding: '18px 0 30px',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '14px 20px',
          borderRadius: '999px',
          background: 'rgba(255, 255, 255, 0.34)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1.5px solid rgba(255, 255, 255, 0.55)',
          fontSize: '0.82rem',
          color: 'var(--text-secondary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrainFront size={16} color="var(--accent-coral)" />
          <strong style={{ color: 'var(--text-primary)' }}>RailLinen</strong>
          <span className="mono" style={{ fontSize: '0.72rem' }}>• 22436</span>
        </div>

        <div style={{ display: 'flex', gap: '16px', fontWeight: 600 }}>
          <button type="button" onClick={onNavigateDashboard} style={{ color: 'var(--text-primary)' }}>
            Dashboard
          </button>
          <button type="button" onClick={onReplayLoader} style={{ color: 'var(--text-primary)' }}>
            Intro
          </button>
        </div>
      </div>
    </footer>
  );
}
