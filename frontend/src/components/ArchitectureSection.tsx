import { ArrowRight, BellRing, Database, QrCode, Radio, RefreshCw, Shield } from 'lucide-react';
import { ITEM_THEFT_STATS } from '../data/mockData';
import './ArchitectureSection.css';

interface ArchitectureSectionProps {
  onOpenDashboard: () => void;
  onOpenScanner: () => void;
}

const STEPS = [
  {
    step: '01',
    icon: QrCode,
    title: 'Sealed-Bag QR Handout',
    desc: 'One quick scan links the bedroll bag to the berth and masked PNR token. Zero slow unfolding at boarding.',
    tech: 'Camera QR • Bag Tag',
  },
  {
    step: '02',
    icon: Database,
    title: 'Offline Chart Caching',
    desc: 'At origin Wi-Fi, the device stores station geofences and berth-to-stop mappings locally. Names and phones stay hidden.',
    tech: 'IndexedDB / SQLite',
  },
  {
    step: '03',
    icon: BellRing,
    title: '30-Min GPS Geofence Alert',
    desc: 'No cellular tower needed. Satellite GPS triggers a grouped collection checklist 30 minutes before each deboarding stop.',
    tech: 'Offline GPS • Speed Check',
  },
  {
    step: '04',
    icon: RefreshCw,
    title: '1-Tap Verify & Auto-Sync',
    desc: 'Catch missing single items instantly via checklist or optional UHF RFID sweep. Confirm return and sync at the next junction.',
    tech: 'UHF RFID Ready • Push Receipt',
  },
];

export default function ArchitectureSection({
  onOpenDashboard,
  onOpenScanner,
}: ArchitectureSectionProps) {
  return (
    <div className="arch">
      {/* 4-Step Flow */}
      <section className="section container" id="architecture">
        <div className="section__head">
          <p className="section__eyebrow mono">SYSTEM ARCHITECTURE</p>
          <h2 className="section__title">Built for dead zones, crowded aisles, and real privacy.</h2>
          <p className="section__lead">
            Every design decision tackles a real ground failure: no 4G in tunnels,
            no time for 5-minute rushes, and no exposing passenger phone numbers to staff.
          </p>
        </div>

        <div className="steps-grid">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.step} className="step-card">
                <div className="step-card__top">
                  <span className="step-card__icon">
                    <Icon size={20} />
                  </span>
                  <span className="step-card__num mono">{item.step}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <span className="step-card__tech mono">{item.tech}</span>
              </article>
            );
          })}
        </div>
      </section>

      {/* Hybrid Tagging Product Showcase */}
      <section className="section section--tinted">
        <div className="container hybrid-grid">
          <div className="hybrid-media">
            <img
              src="/images/smart-bedroll-kit.jpg"
              alt="Sealed eco-friendly train bedroll kit with corner QR tag"
              className="hybrid-media__img"
            />
            <div className="hybrid-media__caption">
              <span className="mono">PHASE 1: BAG QR</span>
              <span>•</span>
              <span className="mono">PHASE 2: UHF RFID INSIDE LINEN</span>
            </div>
          </div>

          <div className="hybrid-copy">
            <p className="section__eyebrow mono">SINGLE-ITEM DATA PROOF</p>
            <h2 className="section__title">Why we tag high-value cloths — not just the bag.</h2>
            <p className="section__lead">
              RTI figures reveal an actual missing ratio of roughly <strong>17 : 15 : 9 : 5 : 1</strong>{' '}
              (towels to sheets to covers to blankets to pillows) instead of 2:1:1:1:1.
              At least <strong>87%+</strong> are individual items stolen separately.
            </p>

            <div className="item-bars">
              {ITEM_THEFT_STATS.map((row) => (
                <div key={row.item} className="item-bar">
                  <div className="item-bar__meta">
                    <span className="item-bar__name">{row.item}</span>
                    <span className="item-bar__val mono">
                      {row.missingLakhs.toFixed(2)}L ({row.sharePct}%)
                    </span>
                  </div>
                  <div className="item-bar__track">
                    <div
                      className={`item-bar__fill ${row.item === 'Face Towel' ? 'is-warn' : ''}`}
                      style={{ width: `${Math.max(8, (row.missingLakhs / 46.54) * 100)}%` }}
                    />
                  </div>
                  <span className="item-bar__strategy">{row.strategy} • ₹{row.unitCostInr} avg</span>
                </div>
              ))}
            </div>

            <div className="hybrid-actions">
              <button type="button" className="btn btn-primary" onClick={onOpenDashboard}>
                Try Operations Console
                <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={onOpenScanner}>
                Test QR Generator
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="section container">
        <div className="pillars">
          <div className="pillar">
            <Shield size={20} className="pillar__icon" />
            <h3>DPDP-Ready Privacy</h3>
            <p>
              Staff devices render only berth codes like <code className="mono">B2-14</code>.
              Encrypted PNR links auto-purge after trip settlement.
            </p>
          </div>
          <div className="pillar">
            <Radio size={20} className="pillar__icon" />
            <h3>Zero-Network Reliability</h3>
            <p>
              Combines satellite GPS geofences, last-station countdown timers, and
              store-and-forward queues for tunnels and rural stretches.
            </p>
          </div>
          <div className="pillar">
            <QrCode size={20} className="pillar__icon" />
            <h3>Protects Attendants Too</h3>
            <p>
              Stops unfair ₹2,000–₹3,000/month salary cuts from daily-wage coach
              staff by logging exact item-level passenger accountability.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
