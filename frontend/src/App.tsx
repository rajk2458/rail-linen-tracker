import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import ArchitectureSection from './components/ArchitectureSection';
import Dashboard from './components/Dashboard';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import Navbar from './components/Navbar';
import QrScannerModal from './components/QrScannerModal';
import VandeBharatBubbleLoader from './components/VandeBharatBubbleLoader';
import { INITIAL_BERTHS, INITIAL_LOGS, ROUTE_STOPS } from './data/mockData';
import type { ActivityLog, AppView, BerthRecord, LinenItemsChecklist, ToastMessage } from './types';
import './App.css';

const STORAGE_KEY_BERTHS = 'raillinen_berths_v1';
const STORAGE_KEY_LOGS = 'raillinen_logs_v1';

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const [showLoader, setShowLoader] = useState(true);
  const [isReplay, setIsReplay] = useState(false);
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BERTHS, JSON.stringify(berths));
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
    } catch {
      // Ignore storage quota issues
    }
  }, [berths, logs]);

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
    setActiveView('dashboard');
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

  const handleSyncQueue = () => {
    const pendingEvents = logs.filter((l) => !l.synced).length;
    setBerths((prev) => prev.map((b) => ({ ...b, pendingSync: false })));
    setLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random()}`,
        timestamp: nowTime(),
        type: 'sync' as const,
        message: `Synced ${pendingEvents} offline event(s) to central Railways server`,
        synced: true,
      },
      ...prev.map((l) => ({ ...l, synced: true })),
    ].slice(0, 40));
    pushToast('ok', 'Offline queue synced', `${pendingEvents} pending event(s) uploaded.`);
  };

  const handleToggleOffline = () => {
    setIsOffline((prev) => {
      const next = !prev;
      pushToast(
        next ? 'warn' : 'ok',
        next ? 'Offline GPS mode active' : 'Back online',
        next
          ? 'Scans & geofence alerts continue locally without network.'
          : 'You can now sync queued offline events.'
      );
      return next;
    });
  };

  const handleResetDemo = () => {
    setBerths(INITIAL_BERTHS);
    setLogs(INITIAL_LOGS);
    setActiveStationCode('CNB');
    localStorage.removeItem(STORAGE_KEY_BERTHS);
    localStorage.removeItem(STORAGE_KEY_LOGS);
    pushToast('info', 'Demo data reset', 'Coach B2 restored to initial trip state.');
  };

  const pendingSyncCount = logs.filter((l) => !l.synced).length;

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
        <VandeBharatBubbleLoader
          isReplay={isReplay}
          onComplete={() => {
            setShowLoader(false);
            setIsReplay(false);
          }}
        />
      )}

      <Navbar
        activeView={activeView}
        onChangeView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenScanner={() => handleOpenScanner()}
        onReplayLoader={() => {
          setIsReplay(true);
          setShowLoader(true);
        }}
        isOffline={isOffline}
        onToggleOffline={handleToggleOffline}
        pendingSyncCount={pendingSyncCount}
      />

      {activeView === 'home' ? (
        <>
          <HeroSection
            onOpenDashboard={() => {
              setActiveView('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenScanner={() => handleOpenScanner()}
          />
          <ArchitectureSection
            onOpenDashboard={() => {
              setActiveView('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenScanner={() => handleOpenScanner()}
          />
        </>
      ) : (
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
          onSyncQueue={handleSyncQueue}
          onResetDemo={handleResetDemo}
        />
      )}

      <Footer
        onNavigateDashboard={() => {
          setActiveView('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onReplayLoader={() => {
          setIsReplay(true);
          setShowLoader(true);
        }}
      />

      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        berths={berths}
        preselectedBerthId={preselectedBerthId}
        onIssueBag={handleIssueBag}
        onQuickReturn={handleMarkReturned}
      />

      {/* Toast stack */}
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
