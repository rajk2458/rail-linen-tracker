import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import ArchitectureSection from './components/ArchitectureSection';
import Dashboard from './components/Dashboard';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import InfoPage from './components/InfoPage';
import Navbar from './components/Navbar';
import QrScannerModal from './components/QrScannerModal';
import ReportSection from './components/ReportSection';
import VandeBharatBubbleLoader from './components/VandeBharatBubbleLoader';
import { INITIAL_BERTHS, INITIAL_LOGS, INITIAL_REPORTS, ROUTE_STOPS } from './data/mockData';
import type {
  ActivityLog,
  AppView,
  BerthRecord,
  ComplaintReport,
  LinenItemsChecklist,
  ToastMessage,
} from './types';
import './App.css';

const STORAGE_KEY_BERTHS = 'raillinen_berths_v1';
const STORAGE_KEY_LOGS = 'raillinen_logs_v1';
const STORAGE_KEY_REPORTS = 'raillinen_reports_v1';

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const [showLoader, setShowLoader] = useState(true);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [isOffline, setIsOffline] = useState(true);
  const [activeStationCode, setActiveStationCode] = useState('CNB');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [preselectedBerthId, setPreselectedBerthId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [berths, setBerths] = useState<BerthRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BERTHS);
      return saved ? (JSON.parse(saved) as BerthRecord[]) : INITIAL_BERTHS;
    } catch {
      return INITIAL_BERTHS;
    }
  });

  const [logs, setLogs] = useState<ActivityLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LOGS);
      return saved ? (JSON.parse(saved) as ActivityLog[]) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  });

  const [reports, setReports] = useState<ComplaintReport[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REPORTS);
      return saved ? (JSON.parse(saved) as ComplaintReport[]) : INITIAL_REPORTS;
    } catch {
      return INITIAL_REPORTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BERTHS, JSON.stringify(berths));
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
      localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(reports));
    } catch {
      // Ignore storage quota issues
    }
  }, [berths, logs, reports]);

  const navigate = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const pushToast = useCallback((tone: ToastMessage['tone'], title: string, detail?: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, tone, title, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const addLog = useCallback(
    (type: ActivityLog['type'], message: string, berthNo?: string) => {
      const entry: ActivityLog = {
        id: `log-${Date.now()}-${Math.random()}`,
        timestamp: nowTime(),
        type,
        message,
        berthNo,
        synced: !isOffline,
      };
      setLogs((prev) => [entry, ...prev].slice(0, 40));
    },
    [isOffline]
  );

  const handleOpenScanner = (berthId?: string) => {
    setPreselectedBerthId(berthId ?? null);
    setScannerOpen(true);
  };

  const handleIssueBag = (berthId: string, qrCode: string) => {
    const target = berths.find((b) => b.id === berthId);
    if (!target) return;

    setBerths((prev) =>
      prev.map((b) =>
        b.id === berthId
          ? {
              ...b,
              bagQrCode: qrCode,
              status: 'issued',
              issuedAt: nowTime(),
              returnedAt: null,
              pendingSync: isOffline,
              items: {
                bedsheet1: true,
                bedsheet2: true,
                blanket: true,
                pillow: true,
                pillowCover: true,
              },
            }
          : b
      )
    );

    addLog(
      'scan_issue',
      `Issued bag ${qrCode} to ${target.berthNo} (masked PNR ${target.maskedPnrRef})`,
      target.berthNo
    );
    pushToast(
      'ok',
      `Assigned to ${target.berthNo}`,
      isOffline ? 'Saved locally — queued for sync.' : 'Synced to Railways cloud.'
    );
    navigate('dashboard');
  };

  const handleMarkReturned = (berthId: string) => {
    const target = berths.find((b) => b.id === berthId);
    if (!target) return;

    setBerths((prev) =>
      prev.map((b) =>
        b.id === berthId
          ? {
              ...b,
              status: 'returned',
              returnedAt: nowTime(),
              pendingSync: isOffline,
              smsSent: true,
              items: {
                bedsheet1: true,
                bedsheet2: true,
                blanket: true,
                pillow: true,
                pillowCover: true,
              },
            }
          : b
      )
    );

    addLog(
      'scan_return',
      `Complete bedroll returned for ${target.berthNo} • Return receipt queued`,
      target.berthNo
    );
    pushToast(
      'ok',
      `${target.berthNo} verified returned`,
      'Instant push receipt triggered for passenger.'
    );
  };

  const handleToggleItem = (berthId: string, key: keyof LinenItemsChecklist) => {
    setBerths((prev) =>
      prev.map((b) =>
        b.id === berthId
          ? {
              ...b,
              items: { ...b.items, [key]: !b.items[key] },
            }
          : b
      )
    );
  };

  const handleFlagMissing = (berthId: string) => {
    const target = berths.find((b) => b.id === berthId);
    if (!target) return;
    const missingCount = Object.values(target.items).filter((v) => !v).length;

    setBerths((prev) =>
      prev.map((b) =>
        b.id === berthId
          ? {
              ...b,
              status: 'missing',
              returnedAt: nowTime(),
              pendingSync: isOffline,
              smsSent: true,
            }
          : b
      )
    );

    addLog(
      'missing',
      `Flagged ${missingCount} missing item(s) on ${target.berthNo} (passenger linked, staff protected)`,
      target.berthNo
    );
    pushToast(
      'warn',
      `${target.berthNo} flagged missing`,
      `${missingCount} item(s) logged against masked PNR ${target.maskedPnrRef}.`
    );
  };

  const handleTriggerGeofence = (stationCode: string) => {
    const stop = ROUTE_STOPS.find((s) => s.code === stationCode);
    if (!stop) return;
    setActiveStationCode(stationCode);

    const affectedBerths = berths.filter(
      (b) => b.deboardStationCode === stationCode && b.status === 'issued'
    );
    const count = affectedBerths.length;

    setBerths((prev) =>
      prev.map((b) =>
        b.deboardStationCode === stationCode && b.status === 'issued'
          ? { ...b, status: 'due_soon' }
          : b
      )
    );

    addLog(
      'alert',
      `Offline GPS geofence hit: ${stop.name} (${stop.code}) ~30 min away — ${count} new berth(s) alerted`
    );
    pushToast(
      'info',
      `30-Min Alert: ${stop.name}`,
      isOffline
        ? `Triggered locally via GPS (no internet). ${count} berth(s) moved to Due Soon.`
        : `${count} berth(s) moved to Due Soon.`
    );
  };

  const handleAddReport = (
    payload: Omit<ComplaintReport, 'id' | 'ticketId' | 'timestamp' | 'status' | 'synced'>
  ) => {
    const ticketNum = 1042 + reports.length;
    const next: ComplaintReport = {
      ...payload,
      id: `rep-${Date.now()}`,
      ticketId: `RL-RPT-${ticketNum}`,
      timestamp: nowTime(),
      status: 'open',
      synced: !isOffline,
    };

    setReports((prev) => [next, ...prev]);
    addLog(
      'report',
      `Complaint ${next.ticketId}: ${next.category} at ${next.coach}/${next.berthNo}`,
      next.berthNo
    );
    pushToast(
      'ok',
      `Complaint ${next.ticketId} saved`,
      isOffline ? 'Stored offline — ready to sync later.' : 'Submitted to Railways control.'
    );
  };

  const handleToggleResolveReport = (reportId: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, status: r.status === 'resolved' ? 'open' : 'resolved' }
          : r
      )
    );
  };

  const handleDeleteReport = (reportId: string) => {
    setReports((prev) => prev.filter((r) => r.id !== reportId));
    pushToast('info', 'Complaint removed', 'Ticket deleted from local queue.');
  };

  const handleSyncQueue = () => {
    const pendingLogs = logs.filter((l) => !l.synced).length;
    const pendingReports = reports.filter((r) => !r.synced).length;
    const total = pendingLogs + pendingReports;

    setBerths((prev) => prev.map((b) => ({ ...b, pendingSync: false })));
    setReports((prev) => prev.map((r) => ({ ...r, synced: true })));
    setLogs((prev) =>
      [
        {
          id: `log-${Date.now()}-${Math.random()}`,
          timestamp: nowTime(),
          type: 'sync' as const,
          message: `Synced ${total} offline event(s) & report(s) to central Railways server`,
          synced: true,
        },
        ...prev.map((l) => ({ ...l, synced: true })),
      ].slice(0, 40)
    );
    pushToast('ok', 'Offline queue synced', `${total} pending item(s) uploaded.`);
  };

  const handleToggleOffline = () => {
    setIsOffline((prev) => {
      const next = !prev;
      pushToast(
        next ? 'warn' : 'ok',
        next ? 'Offline GPS mode active' : 'Back online',
        next
          ? 'Scans, alerts & reports continue locally without network.'
          : 'You can now sync queued offline items.'
      );
      return next;
    });
  };

  const handleResetDemo = () => {
    setBerths(INITIAL_BERTHS);
    setLogs(INITIAL_LOGS);
    setReports(INITIAL_REPORTS);
    setActiveStationCode('CNB');
    localStorage.removeItem(STORAGE_KEY_BERTHS);
    localStorage.removeItem(STORAGE_KEY_LOGS);
    localStorage.removeItem(STORAGE_KEY_REPORTS);
    pushToast('info', 'Data reset', 'Coach B2 restored to initial state.');
  };

  const pendingSyncCount = logs.filter((l) => !l.synced).length;
  const openReportCount = reports.filter((r) => r.status === 'open').length;

  return (
    <div className="app">
      <div className="app-backdrop" aria-hidden="true">
        <img
          src="/images/vande-bharat-glass.jpg"
          alt=""
          className="app-backdrop__img"
        />
        <div className="app-backdrop__veil" />
      </div>

      {showLoader && (
        <VandeBharatBubbleLoader onComplete={() => setShowLoader(false)} />
      )}

      <Navbar
        activeView={activeView}
        onChangeView={navigate}
        onOpenScanner={() => handleOpenScanner()}
        isOffline={isOffline}
        onToggleOffline={handleToggleOffline}
        pendingSyncCount={pendingSyncCount}
        openReportCount={openReportCount}
      />

      {activeView === 'home' && (
        <>
          <HeroSection
            onOpenDashboard={() => navigate('dashboard')}
            onOpenScanner={() => handleOpenScanner()}
            onOpenInfo={() => navigate('info')}
          />
          <ArchitectureSection
            onOpenDashboard={() => navigate('dashboard')}
            onOpenScanner={() => handleOpenScanner()}
            onOpenInfo={() => navigate('info')}
            onOpenReport={() => navigate('report')}
          />
        </>
      )}

      {activeView === 'dashboard' && (
        <Dashboard
          berths={berths}
          logs={logs}
          activeStationCode={activeStationCode}
          isOffline={isOffline}
          onTriggerGeofence={handleTriggerGeofence}
          onToggleItem={handleToggleItem}
          onMarkReturned={handleMarkReturned}
          onFlagMissing={handleFlagMissing}
          onOpenScannerForBerth={handleOpenScanner}
          onOpenReport={() => navigate('report')}
          onSyncQueue={handleSyncQueue}
          onResetDemo={handleResetDemo}
        />
      )}

      {activeView === 'info' && (
        <InfoPage
          onOpenDashboard={() => navigate('dashboard')}
          onOpenScanner={() => handleOpenScanner()}
        />
      )}

      {activeView === 'report' && (
        <ReportSection
          berths={berths}
          reports={reports}
          isOffline={isOffline}
          onAddReport={handleAddReport}
          onToggleResolve={handleToggleResolveReport}
          onDeleteReport={handleDeleteReport}
        />
      )}

      <Footer onNavigate={navigate} />

      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        berths={berths}
        preselectedBerthId={preselectedBerthId}
        onIssueBag={handleIssueBag}
        onQuickReturn={handleMarkReturned}
      />

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.tone}`}>
            {t.tone === 'ok' && <CheckCircle2 size={17} />}
            {t.tone === 'warn' && <AlertTriangle size={17} />}
            {t.tone === 'danger' && <AlertTriangle size={17} />}
            {t.tone === 'info' && <Info size={17} />}
            <div>
              <strong>{t.title}</strong>
              {t.detail && <p>{t.detail}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
