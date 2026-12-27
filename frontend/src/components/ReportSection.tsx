import { useState } from 'react';
import { CheckCircle2, FileWarning, Send, Trash2 } from 'lucide-react';
import { TRAIN_INFO } from '../data/mockData';
import type {
  BerthRecord,
  ComplaintCategory,
  ComplaintReport,
  ComplaintSeverity,
} from '../types';
import './ReportSection.css';

interface ReportSectionProps {
  berths: BerthRecord[];
  reports: ComplaintReport[];
  isOffline: boolean;
  onAddReport: (report: Omit<ComplaintReport, 'id' | 'ticketId' | 'timestamp' | 'status' | 'synced'>) => void;
  onToggleResolve: (reportId: string) => void;
  onDeleteReport: (reportId: string) => void;
}

const CATEGORIES: ComplaintCategory[] = [
  'Missing Linen',
  'Tampered Tag',
  'Damaged Item',
  'Passenger Dispute',
  'Laundry Shortfall',
  'Other',
];

const AFFECTED_ITEMS = [
  'Bedsheet',
  'Blanket',
  'Pillow',
  'Pillow Cover',
  'Disposable Towel',
  'Bag QR',
];

const COACH_OPTIONS = ['B2', 'B1', 'A1', 'A2', 'C4'];

export default function ReportSection({
  berths,
  reports,
  isOffline,
  onAddReport,
  onToggleResolve,
  onDeleteReport,
}: ReportSectionProps) {
  const [coach, setCoach] = useState('B2');
  const [berthNo, setBerthNo] = useState('B2-19');
  const [category, setCategory] = useState<ComplaintCategory>('Missing Linen');
  const [selectedItems, setSelectedItems] = useState<string[]>(['Bedsheet']);
  const [severity, setSeverity] = useState<ComplaintSeverity>('medium');
  const [staffCode, setStaffCode] = useState('STF-408');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const toggleItem = (item: string) => {
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please describe the issue briefly before submitting.');
      return;
    }
    setError(null);
    onAddReport({
      trainNo: TRAIN_INFO.number,
      coach,
      berthNo: berthNo || 'General',
      category,
      items: selectedItems,
      severity,
      description: description.trim(),
      staffCode: staffCode.trim() || 'STAFF',
    });
    setDescription('');
    setSelectedItems([]);
  };

  const openCount = reports.filter((r) => r.status === 'open').length;

  return (
    <main className="report-page">
      <div className="container report-page__inner">
        <header className="info-header">
          <div>
            <p className="dash__eyebrow mono">
              <FileWarning size={13} />
              STAFF PORTAL • {isOffline ? 'OFFLINE QUEUE READY' : 'LIVE SYNC'}
            </p>
            <h1 className="dash__title">Register Complaint</h1>
          </div>
          <span className="badge badge-warn mono">{openCount} Open</span>
        </header>

        <div className="report-grid">
          {/* Registration Form */}
          <form className="panel report-form" onSubmit={handleSubmit}>
            <div className="panel__head-sm">
              <h2>New Incident Report</h2>
              <span className="badge badge-blue mono">Train {TRAIN_INFO.number}</span>
            </div>

            <div className="report-row-3">
              <label className="field">
                <span>Coach</span>
                <select className="field__input" value={coach} onChange={(e) => setCoach(e.target.value)}>
                  {COACH_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Berth</span>
                <select
                  className="field__input"
                  value={berthNo}
                  onChange={(e) => setBerthNo(e.target.value)}
                >
                  <option value="General">General / Depot</option>
                  {berths.map((b) => (
                    <option key={b.id} value={b.berthNo}>{b.berthNo}</option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Staff ID</span>
                <input
                  type="text"
                  className="field__input mono"
                  value={staffCode}
                  onChange={(e) => setStaffCode(e.target.value)}
                  placeholder="STF-408"
                />
              </label>
            </div>

            <div className="field">
              <span>Issue Category</span>
              <div className="chip-group">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-pill ${category === cat ? 'is-active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span>Affected Items</span>
              <div className="chip-group">
                {AFFECTED_ITEMS.map((item) => {
                  const active = selectedItems.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      className={`item-toggle ${active ? 'is-active' : ''}`}
                      onClick={() => toggleItem(item)}
                    >
                      {active ? '✓ ' : '+ '}
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field">
              <span>Priority</span>
              <div className="severity-row">
                {(['low', 'medium', 'high'] as ComplaintSeverity[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`severity-btn is-${lvl} ${severity === lvl ? 'is-active' : ''}`}
                    onClick={() => setSeverity(lvl)}
                  >
                    {lvl.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <label className="field">
              <span>Complaint Details</span>
              <textarea
                id="report-description-input"
                className="field__input field__textarea"
                rows={4}
                placeholder="Write what happened (e.g. passenger left early, tag cut off, shortage from laundry depot)..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (error) setError(null);
                }}
              />
            </label>

            {error && <p className="report-error">{error}</p>}

            <button type="submit" id="report-submit-btn" className="btn btn-primary report-submit">
              <Send size={16} />
              Submit Complaint
            </button>
          </form>

          {/* Submitted Tickets List */}
          <aside className="panel report-list-panel">
            <div className="panel__head-sm">
              <h2>Registered Tickets</h2>
              <span className="badge badge-neutral mono">{reports.length}</span>
            </div>

            <div className="report-list">
              {reports.length === 0 && (
                <p className="berth-empty">No complaints registered yet.</p>
              )}
              {reports.map((r) => (
                <article
                  key={r.id}
                  className={`ticket-card ${r.status === 'resolved' ? 'is-resolved' : ''}`}
                >
                  <div className="ticket-card__top">
                    <strong className="mono">{r.ticketId}</strong>
                    <div className="ticket-card__badges">
                      <span
                        className={`badge ${
                          r.severity === 'high'
                            ? 'badge-danger'
                            : r.severity === 'medium'
                              ? 'badge-warn'
                              : 'badge-neutral'
                        }`}
                      >
                        {r.severity}
                      </span>
                      <span className={`badge ${r.status === 'resolved' ? 'badge-ok' : 'badge-blue'}`}>
                        {r.status}
                      </span>
                    </div>
                  </div>

                  <div className="ticket-card__meta mono">
                    <span>{r.coach} / {r.berthNo}</span>
                    <span>•</span>
                    <span>{r.category}</span>
                    <span>•</span>
                    <span>{r.timestamp}</span>
                  </div>

                  <p className="ticket-card__desc">{r.description}</p>

                  {r.items.length > 0 && (
                    <div className="ticket-card__items">
                      {r.items.map((it) => (
                        <span key={it} className="badge badge-neutral">{it}</span>
                      ))}
                    </div>
                  )}

                  <div className="ticket-card__foot">
                    <span className={`badge ${r.synced ? 'badge-ok' : 'badge-warn'}`}>
                      {r.synced ? 'Synced' : 'Queued'}
                    </span>
                    <div className="ticket-card__actions">
                      <button
                        type="button"
                        className="ticket-btn"
                        onClick={() => onToggleResolve(r.id)}
                      >
                        <CheckCircle2 size={14} />
                        {r.status === 'resolved' ? 'Reopen' : 'Resolve'}
                      </button>
                      <button
                        type="button"
                        className="ticket-btn is-del"
                        onClick={() => onDeleteReport(r.id)}
                        aria-label={`Delete ticket ${r.ticketId}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
