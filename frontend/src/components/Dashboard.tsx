import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  CloudUpload,
  Lock,
  MapPin,
  PackageCheck,
  QrCode,
  Radio,
  RotateCcw,
  Search,
  Send,
  TrainFront,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { DIVISION_HOTSPOTS, ROUTE_STOPS, TRAIN_INFO } from '../data/mockData';
import type { ActivityLog, BerthRecord, LinenItemsChecklist, LinenStatus } from '../types';
import './Dashboard.css';

interface DashboardProps {
  berths: BerthRecord[];
  logs: ActivityLog[];
  activeStationCode: string;
  isOffline: boolean;
  onTriggerGeofence: (stationCode: string) => void;
  onToggleItem: (berthId: string, key: keyof LinenItemsChecklist) => void;
  onMarkReturned: (berthId: string) => void;
  onFlagMissing: (berthId: string) => void;
  onOpenScannerForBerth: (berthId?: string) => void;
  onSyncQueue: () => void;
  onResetDemo: () => void;
}

const ITEM_META: { key: keyof LinenItemsChecklist; label: string; cost: number; tag: string }[] = [
  { key: 'bedsheet1', label: 'Bedsheet 1', cost: 198, tag: 'UHF RFID' },
  { key: 'bedsheet2', label: 'Bedsheet 2', cost: 198, tag: 'UHF RFID' },
  { key: 'blanket', label: 'Blanket', cost: 343, tag: 'UHF RFID' },
  { key: 'pillow', label: 'Pillow', cost: 115, tag: 'UHF RFID' },
  { key: 'pillowCover', label: 'Pillow Cover', cost: 55, tag: '1-Tap' },
];

const STATUS_FILTERS: { id: 'all' | LinenStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'due_soon', label: 'Due Soon' },
  { id: 'issued', label: 'Active' },
  { id: 'returned', label: 'Returned' },
  { id: 'missing', label: 'Missing' },
  { id: 'unassigned', label: 'Vacant' },
];

function badgeClass(status: LinenStatus) {
  if (status === 'returned') return 'badge-ok';
  if (status === 'due_soon') return 'badge-warn';
  if (status === 'missing') return 'badge-danger';
  if (status === 'issued') return 'badge-blue';
  return 'badge-neutral';
}

function statusLabel(status: LinenStatus) {
  if (status === 'due_soon') return 'Due 30m';
  if (status === 'issued') return 'Issued';
  if (status === 'returned') return 'Returned';
  if (status === 'missing') return 'Missing';
  return 'Vacant';
}

export default function Dashboard({
  berths,
  logs,
  activeStationCode,
  isOffline,
  onTriggerGeofence,
  onToggleItem,
  onMarkReturned,
  onFlagMissing,
  onOpenScannerForBerth,
  onSyncQueue,
  onResetDemo,
}: DashboardProps) {
  const [filter, setFilter] = useState<'all' | LinenStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>('b-03');

  const stats = useMemo(() => {
    const issued = berths.filter((b) => b.status === 'issued').length;
    const dueSoon = berths.filter((b) => b.status === 'due_soon').length;
    const returned = berths.filter((b) => b.status === 'returned').length;
    const missing = berths.filter((b) => b.status === 'missing').length;
    const pendingSync = logs.filter((l) => !l.synced).length;

    let missingLossInr = 0;
    for (const b of berths) {
      if (b.status === 'missing') {
        for (const meta of ITEM_META) {
          if (!b.items[meta.key]) missingLossInr += meta.cost;
        }
      }
    }
    return { issued, dueSoon, returned, missing, pendingSync, missingLossInr };
  }, [berths, logs]);

  const filteredBerths = useMemo(() => {
    const q = search.trim().toLowerCase();
    return berths.filter((b) => {
      if (filter !== 'all' && b.status !== filter) return false;
      if (!q) return true;
      return (
        b.berthNo.toLowerCase().includes(q) ||
        b.deboardStationCode.toLowerCase().includes(q) ||
        (b.bagQrCode && b.bagQrCode.toLowerCase().includes(q))
      );
    });
  }, [berths, filter, search]);

  const selectedBerth =
    berths.find((b) => b.id === selectedId) || filteredBerths[0] || berths[0];

  const missingItemsOnSelected = selectedBerth
    ? ITEM_META.filter((m) => !selectedBerth.items[m.key])
    : [];
  const missingCostSelected = missingItemsOnSelected.reduce((acc, m) => acc + m.cost, 0);

  const activeStopIndex = Math.max(
    1,
    ROUTE_STOPS.findIndex((s) => s.code === activeStationCode)
  );
  const progressPct = ((activeStopIndex - 0.3) / (ROUTE_STOPS.length - 1)) * 100;

  return (
    <main className="dash">
      <div className="container dash__inner">
        {/* Top Bar */}
        <section className="dash__header">
          <div>
            <p className="dash__eyebrow mono">
              <TrainFront size={14} />
              TRAIN {TRAIN_INFO.number} • {TRAIN_INFO.name.toUpperCase()}
            </p>
            <h1 className="dash__title">Coach {selectedBerth?.coach ?? 'B2'} Operations Console</h1>
            <p className="dash__route">
              {TRAIN_INFO.route} • <span className="mono">{isOffline ? 'OFFLINE GPS MODE' : 'CLOUD CONNECTED'}</span>
            </p>
          </div>

          <div className="dash__header-actions">
            {stats.pendingSync > 0 && (
              <button
                type="button"
                id="dash-sync-btn"
                className="btn btn-saffron btn-sm"
                onClick={onSyncQueue}
                disabled={isOffline}
                title={isOffline ? 'Reconnect Online to sync queued events' : 'Upload offline events'}
              >
                <CloudUpload size={15} />
                Sync Queue ({stats.pendingSync})
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={onResetDemo}>
              <RotateCcw size={14} />
              Reset
            </button>
            <button
              type="button"
              id="dash-scan-btn"
              className="btn btn-primary btn-sm"
              onClick={() => onOpenScannerForBerth()}
            >
              <QrCode size={15} />
              Scan Bedroll QR
            </button>
          </div>
        </section>

        {/* KPI Cards */}
        <section className="kpi-grid" aria-label="Coach summary metrics">
          <div className="kpi-card">
            <span className="kpi-card__label">Active Issued</span>
            <strong className="kpi-card__val">{stats.issued}</strong>
            <span className="kpi-card__hint">
              <PackageCheck size={13} /> Linked to masked PNRs
            </span>
          </div>
          <div className="kpi-card is-warn">
            <span className="kpi-card__label">Due in ≤30 Min</span>
            <strong className="kpi-card__val">{stats.dueSoon}</strong>
            <span className="kpi-card__hint">
              <BellRing size={13} /> Triggered for {activeStationCode}
            </span>
          </div>
          <div className="kpi-card is-ok">
            <span className="kpi-card__label">Returned &amp; Verified</span>
            <strong className="kpi-card__val">{stats.returned}</strong>
            <span className="kpi-card__hint">
              <CheckCircle2 size={13} /> Push receipts dispatched
            </span>
          </div>
          <div className="kpi-card is-danger">
            <span className="kpi-card__label">Flagged Missing</span>
            <strong className="kpi-card__val">{stats.missing}</strong>
            <span className="kpi-card__hint">
              <AlertTriangle size={13} /> ₹{stats.missingLossInr} tracked (not staff pay)
            </span>
          </div>
        </section>

        {/* Offline GPS Geofence Alert Simulator */}
        <section className="panel geofence">
          <div className="geofence__head">
            <div>
              <h2>
                <MapPin size={17} color="var(--brand-saffron)" />
                Offline GPS Geofence Simulator
              </h2>
              <p>
                Click any upcoming station to simulate crossing its <strong>30-minute radius without internet</strong>.
                Berths deboarding there will automatically turn amber.
              </p>
            </div>
            <span className="badge badge-blue mono">
              <Lock size={11} />
              Zero Name / Phone Exposure
            </span>
          </div>

          <div className="route-bar">
            <div className="route-bar__track">
              <div className="route-bar__fill" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="route-stops">
              {ROUTE_STOPS.map((stop, idx) => {
                const isOrigin = idx === 0;
                const isActive = stop.code === activeStationCode;
                const dueCount = berths.filter(
                  (b) =>
                    b.deboardStationCode === stop.code &&
                    (b.status === 'issued' || b.status === 'due_soon')
                ).length;

                return (
                  <div key={stop.code} className={`route-stop ${isActive ? 'is-active' : ''}`}>
                    <span className="route-stop__dot" />
                    <div className="route-stop__meta">
                      <strong>{stop.code}</strong>
                      <span>{stop.name}</span>
                      <span className="mono route-stop__km">{stop.kmFromOrigin} km • {stop.scheduledTime}</span>
                    </div>
                    {!isOrigin && (
                      <button
                        type="button"
                        id={`geofence-btn-${stop.code}`}
                        className={`btn btn-sm ${isActive ? 'btn-saffron' : 'btn-secondary'}`}
                        onClick={() => onTriggerGeofence(stop.code)}
                      >
                        <BellRing size={13} />
                        {isActive ? 'Alert Active' : 'Fire 30m'} ({dueCount})
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Main Workspace: Berth Grid + Inspector */}
        <section className="workspace-grid">
          <div className="panel berths-panel">
            <div className="berths-panel__head">
              <div>
                <h2>Privacy-Masked Berth Map</h2>
                <p>Select any berth to verify individual items or assign a new QR bag.</p>
              </div>
              <div className="search-box">
                <Search size={14} />
                <input
                  type="text"
                  placeholder="Search B2-07 or QR..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="filter-row">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-pill ${filter === f.id ? 'is-active' : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="berth-grid">
              {filteredBerths.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  id={`berth-card-${b.berthNo}`}
                  className={`berth-card status-${b.status} ${selectedBerth?.id === b.id ? 'is-selected' : ''}`}
                  onClick={() => setSelectedId(b.id)}
                >
                  <div className="berth-card__top">
                    <strong className="mono">{b.berthNo}</strong>
                    <span className="berth-card__type mono">{b.berthType}</span>
                  </div>
                  <span className={`badge ${badgeClass(b.status)}`}>
                    {statusLabel(b.status)}
                  </span>
                  <div className="berth-card__foot mono">
                    <span>PNR {b.maskedPnrRef}</span>
                    <span>→ {b.deboardStationCode}</span>
                  </div>
                  {b.pendingSync && <span className="berth-card__sync" title="Pending cloud sync" />}
                </button>
              ))}
              {filteredBerths.length === 0 && (
                <div className="berth-empty">No berths match that filter.</div>
              )}
            </div>
          </div>

          {/* Right Panel: Selected Berth Inspector */}
          <aside className="panel inspector">
            {selectedBerth && (
              <>
                <div className="inspector__head">
                  <div>
                    <span className="inspector__eyebrow mono">SELECTED BERTH</span>
                    <h2>{selectedBerth.berthNo}</h2>
                  </div>
                  <span className={`badge ${badgeClass(selectedBerth.status)}`}>
                    {statusLabel(selectedBerth.status)}
                  </span>
                </div>

                <div className="inspector__meta">
                  <div>
                    <span>Masked Ref</span>
                    <strong className="mono">PNR {selectedBerth.maskedPnrRef}</strong>
                  </div>
                  <div>
                    <span>Deboarding</span>
                    <strong>{selectedBerth.deboardStationCode} ({selectedBerth.deboardStationName})</strong>
                  </div>
                  <div>
                    <span>Bag QR ID</span>
                    <strong className="mono">{selectedBerth.bagQrCode ?? 'Not assigned'}</strong>
                  </div>
                  <div>
                    <span>Identity View</span>
                    <strong className="inspector__privacy">
                      <Lock size={12} /> Hidden
                    </strong>
                  </div>
                </div>

                {selectedBerth.status === 'unassigned' ? (
                  <div className="inspector__vacant">
                    <p>No bedroll issued to this berth yet. Scan a sealed bag QR to allocate it.</p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onOpenScannerForBerth(selectedBerth.id)}
                    >
                      <QrCode size={16} />
                      Assign Bag via QR
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="checklist">
                      <div className="checklist__head">
                        <span>1-Tap Return Checklist</span>
                        <span className="mono">
                          {selectedBerth.rfidTagIds ? 'RFID-Ready' : 'QR Mode'}
                        </span>
                      </div>
                      {ITEM_META.map((item) => {
                        const checked = selectedBerth.items[item.key];
                        return (
                          <button
                            key={item.key}
                            type="button"
                            className={`check-row ${checked ? 'is-checked' : 'is-missing'}`}
                            onClick={() => onToggleItem(selectedBerth.id, item.key)}
                          >
                            <span className="check-row__box">{checked ? '✓' : '!'}</span>
                            <span className="check-row__label">
                              <strong>{item.label}</strong>
                              <small className="mono">
                                {item.tag} • ₹{item.cost}
                              </small>
                            </span>
                            <span className="check-row__state mono">
                              {checked ? 'OK' : 'MISSING'}
                            </span>
                          </button>
                        );
                      })}
                      <div className="check-note">
                        Face towels switched to <strong>disposable kit</strong> (eliminates 37% of thefts).
                      </div>
                    </div>

                    <div className="inspector__actions">
                      <button
                        type="button"
                        id="inspector-return-btn"
                        className="btn btn-primary"
                        onClick={() => onMarkReturned(selectedBerth.id)}
                      >
                        <Send size={15} />
                        Verify Complete &amp; Receipt
                      </button>
                      {missingItemsOnSelected.length > 0 && (
                        <button
                          type="button"
                          id="inspector-flag-btn"
                          className="btn btn-saffron"
                          onClick={() => onFlagMissing(selectedBerth.id)}
                        >
                          <AlertTriangle size={15} />
                          Flag {missingItemsOnSelected.length} Missing (₹{missingCostSelected})
                        </button>
                      )}
                    </div>
                  </>
                )}

                {selectedBerth.rfidTagIds && (
                  <div className="rfid-preview">
                    <span className="rfid-preview__title mono">
                      <Radio size={13} />
                      Phase 2 UHF RFID Tag Slots
                    </span>
                    <div className="rfid-preview__grid mono">
                      <span>Blanket: {selectedBerth.rfidTagIds.blanket}</span>
                      <span>Sheet 1: {selectedBerth.rfidTagIds.sheet1}</span>
                      <span>Sheet 2: {selectedBerth.rfidTagIds.sheet2}</span>
                      <span>Pillow: {selectedBerth.rfidTagIds.pillow}</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </aside>
        </section>

        {/* Bottom Insights: Offline Log + Hotspot Divisions */}
        <section className="bottom-grid">
          <div className="panel">
            <div className="panel__head-sm">
              <h2>
                <Clock size={16} color="var(--brand-blue)" />
                Activity &amp; Offline Sync Log
              </h2>
              <span className="badge badge-neutral mono">{logs.length} events</span>
            </div>
            <ul className="log-list">
              {logs.map((entry) => (
                <li key={entry.id} className="log-item">
                  <span className="log-item__time mono">{entry.timestamp}</span>
                  <span className="log-item__msg">{entry.message}</span>
                  <span className={`badge ${entry.synced ? 'badge-ok' : 'badge-warn'}`}>
                    {entry.synced ? 'Synced' : 'Queued'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel">
            <div className="panel__head-sm">
              <h2>Priority Divisions (RTI 2022–26)</h2>
              <span className="badge badge-blue">Top 10 = 67% loss</span>
            </div>
            <div className="hotspot-table-wrap">
              <table className="hotspot-table">
                <thead>
                  <tr>
                    <th>Division</th>
                    <th>Missing</th>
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
          </div>
        </section>
      </div>
    </main>
  );
}
