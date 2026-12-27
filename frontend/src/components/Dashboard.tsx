import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  CloudUpload,
  FileWarning,
  Lock,
  MapPin,
  PackageCheck,
  QrCode,
  Radio,
  RotateCcw,
  Search,
  Send,
  TrainFront,
} from 'lucide-react';
import { ROUTE_STOPS, TRAIN_INFO } from '../data/mockData';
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
  onOpenReport: () => void;
  onSyncQueue: () => void;
  onResetDemo: () => void;
}

const ITEM_META: { key: keyof LinenItemsChecklist; label: string; cost: number; tag: string }[] = [
  { key: 'bedsheet1', label: 'Bedsheet 1', cost: 198, tag: 'RFID' },
  { key: 'bedsheet2', label: 'Bedsheet 2', cost: 198, tag: 'RFID' },
  { key: 'blanket', label: 'Blanket', cost: 343, tag: 'RFID' },
  { key: 'pillow', label: 'Pillow', cost: 115, tag: 'RFID' },
  { key: 'pillowCover', label: 'Pillow Cover', cost: 55, tag: '1-Tap' },
];

const STATUS_FILTERS: { id: 'all' | LinenStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'due_soon', label: 'Due 30m' },
  { id: 'issued', label: 'Issued' },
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
  onOpenReport,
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
        {/* Compact Glass Header */}
        <section className="dash__header">
          <div>
            <p className="dash__eyebrow mono">
              <TrainFront size={13} />
              {TRAIN_INFO.number} • {isOffline ? 'OFFLINE GPS' : 'LIVE CLOUD'}
            </p>
            <h1 className="dash__title">Coach {selectedBerth?.coach ?? 'B2'} Control</h1>
          </div>

          <div className="dash__header-actions">
            {stats.pendingSync > 0 && (
              <button
                type="button"
                id="dash-sync-btn"
                className="btn btn-saffron btn-sm"
                onClick={onSyncQueue}
                disabled={isOffline}
              >
                <CloudUpload size={15} />
                Sync ({stats.pendingSync})
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenReport}>
              <FileWarning size={14} />
              Report
            </button>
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
              Scan QR
            </button>
          </div>
        </section>

        {/* KPI Glass Strip */}
        <section className="kpi-grid" aria-label="Coach summary metrics">
          <div className="kpi-card">
            <span className="kpi-card__orb is-blue"><PackageCheck size={17} /></span>
            <div>
              <strong className="kpi-card__val">{stats.issued}</strong>
              <span className="kpi-card__label">Issued</span>
            </div>
          </div>
          <div className="kpi-card">
            <span className="kpi-card__orb is-warn"><BellRing size={17} /></span>
            <div>
              <strong className="kpi-card__val">{stats.dueSoon}</strong>
              <span className="kpi-card__label">Due · {activeStationCode}</span>
            </div>
          </div>
          <div className="kpi-card">
            <span className="kpi-card__orb is-ok"><CheckCircle2 size={17} /></span>
            <div>
              <strong className="kpi-card__val">{stats.returned}</strong>
              <span className="kpi-card__label">Returned</span>
            </div>
          </div>
          <div className="kpi-card">
            <span className="kpi-card__orb is-danger"><AlertTriangle size={17} /></span>
            <div>
              <strong className="kpi-card__val">{stats.missing}</strong>
              <span className="kpi-card__label">Missing · ₹{stats.missingLossInr}</span>
            </div>
          </div>
        </section>

        {/* Sleek Route Geofence Bar */}
        <section className="panel geofence">
          <div className="geofence__head">
            <h2>
              <MapPin size={16} color="var(--accent-coral)" />
              Route Alerts
            </h2>
            <span className="badge badge-blue mono">
              <Lock size={11} />
              Masked
            </span>
          </div>

          <div className="route-bar__track">
            <div className="route-bar__fill" style={{ width: `${progressPct}%` }} />
            <span className="route-bar__knob" style={{ left: `${progressPct}%` }} />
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
                  <div className="route-stop__info">
                    <span className="route-stop__dot" />
                    <div>
                      <strong>{stop.code}</strong>
                      <span>{stop.name}</span>
                    </div>
                  </div>
                  {!isOrigin ? (
                    <button
                      type="button"
                      id={`geofence-btn-${stop.code}`}
                      className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => onTriggerGeofence(stop.code)}
                    >
                      <BellRing size={12} />
                      {isActive ? `Active (${dueCount})` : `30m (${dueCount})`}
                    </button>
                  ) : (
                    <span className="route-stop__origin mono">{stop.scheduledTime}</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Twin Floating Glass Frames (Berth Map + Selected Berth Inspector) */}
        <section className="workspace-grid">
          <div className="panel berths-panel">
            <div className="berths-panel__head">
              <h2>Berth Map</h2>
              <div className="search-box">
                <Search size={14} />
                <input
                  type="text"
                  placeholder="B2-07 or QR..."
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
                    <span>{b.maskedPnrRef}</span>
                    <span>→ {b.deboardStationCode}</span>
                  </div>
                  {b.pendingSync && <span className="berth-card__sync" title="Queued" />}
                </button>
              ))}
              {filteredBerths.length === 0 && (
                <div className="berth-empty">No berths found.</div>
              )}
            </div>
          </div>

          {/* Inspector Card (styled like left "Now Playing" glass frame) */}
          <aside className="panel inspector">
            {selectedBerth && (
              <>
                <div className="inspector__head">
                  <div>
                    <span className="inspector__eyebrow mono">PNR {selectedBerth.maskedPnrRef}</span>
                    <h2>{selectedBerth.berthNo}</h2>
                  </div>
                  <span className={`badge ${badgeClass(selectedBerth.status)}`}>
                    {statusLabel(selectedBerth.status)}
                  </span>
                </div>

                <div className="inspector__chips">
                  <div>
                    <span>Stop</span>
                    <strong>{selectedBerth.deboardStationCode}</strong>
                  </div>
                  <div>
                    <span>Bag QR</span>
                    <strong className="mono">{selectedBerth.bagQrCode ? selectedBerth.bagQrCode.slice(-4) : '—'}</strong>
                  </div>
                  <div>
                    <span>PII</span>
                    <strong className="inspector__privacy">
                      <Lock size={11} /> Masked
                    </strong>
                  </div>
                </div>

                {selectedBerth.status === 'unassigned' ? (
                  <div className="inspector__vacant">
                    <p>No bag assigned.</p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onOpenScannerForBerth(selectedBerth.id)}
                    >
                      <QrCode size={16} />
                      Assign QR Bag
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="checklist">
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
                              <small className="mono">{item.tag} • ₹{item.cost}</small>
                            </span>
                            <span className="check-row__state mono">
                              {checked ? 'OK' : 'MISS'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="inspector__actions">
                      <button
                        type="button"
                        id="inspector-return-btn"
                        className="btn btn-primary"
                        onClick={() => onMarkReturned(selectedBerth.id)}
                      >
                        <Send size={15} />
                        Verify Complete
                      </button>
                      {missingItemsOnSelected.length > 0 && (
                        <button
                          type="button"
                          id="inspector-flag-btn"
                          className="btn btn-saffron"
                          onClick={() => onFlagMissing(selectedBerth.id)}
                        >
                          <AlertTriangle size={15} />
                          Flag {missingItemsOnSelected.length} Missing · ₹{missingCostSelected}
                        </button>
                      )}
                    </div>
                  </>
                )}

                {selectedBerth.rfidTagIds && (
                  <div className="rfid-preview mono">
                    <span className="rfid-preview__title">
                      <Radio size={12} /> UHF RFID Tags
                    </span>
                    <div className="rfid-preview__grid">
                      <span>{selectedBerth.rfidTagIds.blanket}</span>
                      <span>{selectedBerth.rfidTagIds.sheet1}</span>
                      <span>{selectedBerth.rfidTagIds.sheet2}</span>
                      <span>{selectedBerth.rfidTagIds.pillow}</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </aside>
        </section>

        {/* Activity Log (Priority Divisions moved cleanly to Info tab) */}
        <section className="panel">
          <div className="panel__head-sm">
            <h2>
              <Clock size={16} color="var(--accent-cobalt)" />
              Activity Log
            </h2>
            <span className="badge badge-neutral mono">{logs.length}</span>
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
        </section>
      </div>
    </main>
  );
}
