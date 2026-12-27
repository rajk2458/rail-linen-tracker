import { Info, PiggyBank, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react';
import { DIVISION_HOTSPOTS, ITEM_THEFT_STATS } from '../data/mockData';
import TagShowcase from './TagShowcase';
import './ArchitectureSection.css';
import './InfoPage.css';

interface InfoPageProps {
  onOpenDashboard: () => void;
  onOpenScanner: () => void;
}

export default function InfoPage({ onOpenDashboard, onOpenScanner }: InfoPageProps) {
  return (
    <main className="info-page">
      <div className="container info-page__inner">
        <header className="info-header">
          <div>
            <p className="dash__eyebrow mono">
              <Info size={13} />
              RTI 2022–26 • ANALYTICS &amp; STRATEGY
            </p>
            <h1 className="dash__title">Theft Insights &amp; Potential</h1>
          </div>
          <span className="badge badge-blue mono">54 / 69 Divisions</span>
        </header>

        {/* Separated Potential / Loss Metrics */}
        <section className="kpi-grid" aria-label="RTI loss and savings metrics">
          <div className="kpi-card">
            <span className="kpi-card__orb is-blue"><ShieldAlert size={17} /></span>
            <div>
              <strong className="kpi-card__val">1.27 Cr</strong>
              <span className="kpi-card__label">Items Lost</span>
            </div>
          </div>
          <div className="kpi-card">
            <span className="kpi-card__orb is-danger"><TrendingUp size={17} /></span>
            <div>
              <strong className="kpi-card__val">₹104.5 Cr</strong>
              <span className="kpi-card__label">4-Year Loss</span>
            </div>
          </div>
          <div className="kpi-card">
            <span className="kpi-card__orb is-warn"><Info size={17} /></span>
            <div>
              <strong className="kpi-card__val">67%</strong>
              <span className="kpi-card__label">Top 10 Zones</span>
            </div>
          </div>
          <div className="kpi-card">
            <span className="kpi-card__orb is-ok"><PiggyBank size={17} /></span>
            <div>
              <strong className="kpi-card__val">₹63–73 Cr</strong>
              <span className="kpi-card__label">4-Yr Savings Target</span>
            </div>
          </div>
        </section>

        {/* Twin Glass Cards: Interactive Tag Switcher + Missing Item Breakdown */}
        <section className="twin-grid">
          <TagShowcase onOpenDashboard={onOpenDashboard} onOpenScanner={onOpenScanner} />

          <article className="glass-card stats-card">
            <div className="showcase-card__head">
              <span className="card-eyebrow mono">THEFT BY ITEM</span>
              <span className="badge badge-warn">87%+ Single Items</span>
            </div>

            <h2 className="stats-card__title">Missing Items Breakdown</h2>

            <div className="glass-bars">
              {ITEM_THEFT_STATS.map((row) => (
                <div key={row.item} className="glass-bar">
                  <div className="glass-bar__top">
                    <span className="glass-bar__name">{row.item}</span>
                    <span className="glass-bar__val mono">
                      {row.missingLakhs.toFixed(1)}L · {row.sharePct}% · ₹{row.unitCostInr}
                    </span>
                  </div>
                  <div className="glass-bar__track">
                    <div
                      className={`glass-bar__fill ${row.item === 'Face Towel' ? 'is-coral' : ''}`}
                      style={{ width: `${Math.max(10, (row.missingLakhs / 46.54) * 100)}%` }}
                    />
                  </div>
                  <span className="info-strategy">{row.strategy}</span>
                </div>
              ))}
            </div>

            <div className="stats-card__foot mono">
              <span>Expected 2:1:1:1:1</span>
              <span>Actual 15:9:17:5:1</span>
            </div>
          </article>
        </section>

        {/* Priority Divisions & Zones Table */}
        <section className="panel">
          <div className="panel__head-sm">
            <h2>Priority Divisions &amp; Zones</h2>
            <span className="badge badge-blue">Top 10 = 67% Loss</span>
          </div>
          <div className="hotspot-table-wrap">
            <table className="hotspot-table">
              <thead>
                <tr>
                  <th>Division</th>
                  <th>Lost</th>
                  <th>Top Item</th>
                  <th>Trend</th>
                </tr>
              </thead>
              <tbody>
                {DIVISION_HOTSPOTS.map((d) => (
                  <tr key={d.division}>
                    <td>
                      <strong>{d.division}</strong>
                      <span className="hotspot-zone mono">{d.zone}</span>
                    </td>
                    <td className="mono">{d.missingLakhs.toFixed(2)}L</td>
                    <td>{d.topItem}</td>
                    <td>
                      <span
                        className={`badge ${
                          d.trend === 'down' || d.trend === 'zero'
                            ? 'badge-ok'
                            : 'badge-danger'
                        }`}
                      >
                        {d.trend === 'up' && <TrendingUp size={11} />}
                        {d.trend === 'down' && <TrendingDown size={11} />}
                        {d.trendLabel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Potential & Rollout Budget Strip */}
        <section className="roi-strip">
          <div className="roi-pill">
            <span className="mono">CONSERVATIVE (40%)</span>
            <strong>~₹42 Cr Saved</strong>
          </div>
          <div className="roi-pill is-highlight">
            <span className="mono">REALISTIC TARGET (60–70%)</span>
            <strong>~₹63–73 Cr Saved</strong>
          </div>
          <div className="roi-pill">
            <span className="mono">BENCHMARK (DELHI −79%)</span>
            <strong>~₹84 Cr Saved</strong>
          </div>
        </section>
      </div>
    </main>
  );
}
