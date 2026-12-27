import { BellRing, Database, FileWarning, Info, QrCode, RefreshCw } from 'lucide-react';
import TagShowcase from './TagShowcase';
import './ArchitectureSection.css';

interface ArchitectureSectionProps {
  onOpenDashboard: () => void;
  onOpenScanner: () => void;
  onOpenInfo: () => void;
  onOpenReport: () => void;
}

const FLOW = [
  { step: '01', icon: QrCode, title: 'Scan Bag QR', tag: 'Assign Berth' },
  { step: '02', icon: Database, title: 'Cache Offline', tag: 'Zero PII' },
  { step: '03', icon: BellRing, title: '30m GPS Alert', tag: 'No Network' },
  { step: '04', icon: RefreshCw, title: 'Verify & Sync', tag: 'Push Receipt' },
];

export default function ArchitectureSection({
  onOpenDashboard,
  onOpenScanner,
  onOpenInfo,
  onOpenReport,
}: ArchitectureSectionProps) {
  return (
    <section className="overview container" id="architecture">
      {/* Compact 4-step floating glass rail */}
      <div className="flow-strip">
        {FLOW.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.step} className="flow-pill">
              <span className="flow-pill__icon">
                <Icon size={18} />
              </span>
              <div className="flow-pill__text">
                <strong>{item.title}</strong>
                <span className="mono">{item.step} • {item.tag}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Focused Home Twin Cards: Interactive Tag Switcher + Quick Links to Info & Report */}
      <div className="twin-grid">
        <TagShowcase onOpenDashboard={onOpenDashboard} onOpenScanner={onOpenScanner} />

        <article className="glass-card quick-links-card">
          <div className="showcase-card__head">
            <span className="card-eyebrow mono">QUICK ACCESS</span>
            <span className="badge badge-blue">Organized</span>
          </div>

          <h2 className="stats-card__title">Analytics &amp; Staff Tools</h2>

          <div className="quick-link-list">
            <button type="button" className="quick-link-tile" onClick={onOpenInfo}>
              <span className="quick-link-tile__orb is-blue">
                <Info size={20} />
              </span>
              <div className="quick-link-tile__text">
                <strong>Info &amp; Insights</strong>
                <span>Priority zones, lost items, theft share &amp; ₹73 Cr savings potential.</span>
              </div>
            </button>

            <button type="button" className="quick-link-tile" onClick={onOpenReport}>
              <span className="quick-link-tile__orb is-coral">
                <FileWarning size={20} />
              </span>
              <div className="quick-link-tile__text">
                <strong>Staff Complaint Report</strong>
                <span>Register missing linen, damaged items, tampered tags, or disputes offline.</span>
              </div>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
