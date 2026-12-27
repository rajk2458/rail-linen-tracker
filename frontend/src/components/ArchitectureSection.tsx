import { ArrowRight, BellRing, Database, QrCode, RefreshCw } from 'lucide-react';
import { ITEM_THEFT_STATS } from '../data/mockData';
import './ArchitectureSection.css';

interface ArchitectureSectionProps {
  onOpenDashboard: () => void;
  onOpenScanner: () => void;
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

      {/* Twin floating frosted glass cards (mirroring reference visual) */}
      <div className="twin-grid">
        <article className="glass-card showcase-card">
          <div className="showcase-card__head">
            <span className="card-eyebrow mono">SMART KIT</span>
            <span className="badge badge-blue">Hybrid</span>
          </div>

          <div className="showcase-card__media">
            <img
              src="/images/smart-bedroll-glass.jpg"
              alt="Frosted smart bedroll kit with tag label"
            />
          </div>

          <h2 className="showcase-card__title">Tag What Matters</h2>
          <div className="tag-row">
            <span className="tag-pill">Bag QR</span>
            <span className="tag-pill">Blanket RFID</span>
            <span className="tag-pill">Sheet RFID</span>
            <span className="tag-pill is-coral">Disposable Towel</span>
          </div>

          <div className="showcase-card__actions">
            <button type="button" className="btn btn-primary" onClick={onOpenDashboard}>
              Dashboard
              <ArrowRight size={16} />
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenScanner}>
              QR Label
            </button>
          </div>
        </article>

        <article className="glass-card stats-card">
          <div className="showcase-card__head">
            <span className="card-eyebrow mono">RTI BREAKDOWN</span>
            <span className="badge badge-warn">87%+ Single Items</span>
          </div>

          <h2 className="stats-card__title">Missing by Item</h2>

          <div className="glass-bars">
            {ITEM_THEFT_STATS.map((row) => (
              <div key={row.item} className="glass-bar">
                <div className="glass-bar__top">
                  <span className="glass-bar__name">{row.item}</span>
                  <span className="glass-bar__val mono">
                    {row.missingLakhs.toFixed(1)}L · {row.sharePct}%
                  </span>
                </div>
                <div className="glass-bar__track">
                  <div
                    className={`glass-bar__fill ${row.item === 'Face Towel' ? 'is-coral' : ''}`}
                    style={{ width: `${Math.max(10, (row.missingLakhs / 46.54) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="stats-card__foot mono">
            <span>54 Divisions</span>
            <span>₹104.5 Cr Reported</span>
          </div>
        </article>
      </div>
    </section>
  );
}
