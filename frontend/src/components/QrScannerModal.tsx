import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import QRCode from 'qrcode';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  Download,
  QrCode,
  ScanLine,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import type { BerthRecord } from '../types';
import './QrScannerModal.css';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  berths: BerthRecord[];
  preselectedBerthId?: string | null;
  onIssueBag: (berthId: string, qrCode: string) => void;
  onQuickReturn: (berthId: string) => void;
}

type ModalTab = 'scan' | 'generate';

export default function QrScannerModal({
  isOpen,
  onClose,
  berths,
  preselectedBerthId,
  onIssueBag,
  onQuickReturn,
}: QrScannerModalProps) {
  const [tab, setTab] = useState<ModalTab>('scan');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [selectedBerthId, setSelectedBerthId] = useState<string>('');
  const [genBerthId, setGenBerthId] = useState<string>('');
  const [genQrDataUrl, setGenQrDataUrl] = useState<string>('');

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync defaults when opening
  useEffect(() => {
    if (!isOpen) return;
    const defaultUnassigned =
      preselectedBerthId ||
      berths.find((b) => b.status === 'unassigned')?.id ||
      berths[0]?.id ||
      '';
    setSelectedBerthId(defaultUnassigned);
    setGenBerthId(defaultUnassigned);
    setScannedCode(null);
    setCameraError(null);
    setManualCode('');
  }, [isOpen, preselectedBerthId, berths]);

  // Stop camera cleanly on close or tab switch
  const stopCamera = async () => {
    const instance = scannerRef.current;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
        await instance.clear();
      } catch {
        // Ignore cleanup races
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen || tab !== 'scan') {
      void stopCamera();
    }
    return () => {
      void stopCamera();
    };
  }, [isOpen, tab]);

  // Generate real scannable QR PNG for the selected berth/bag
  useEffect(() => {
    if (!isOpen || !genBerthId) return;
    const target = berths.find((b) => b.id === genBerthId);
    if (!target) return;
    const payload =
      target.bagQrCode || `RL-22436-${target.berthNo}-NEW`;

    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      color: { dark: '#0A1018', light: '#FFFFFF' },
    })
      .then((url) => setGenQrDataUrl(url))
      .catch(() => setGenQrDataUrl(''));
  }, [isOpen, genBerthId, berths]);

  if (!isOpen) return null;

  const startCamera = async () => {
    setCameraError(null);
    try {
      await stopCamera();
      const html5Qr = new Html5Qrcode('qr-reader-viewport');
      scannerRef.current = html5Qr;
      setCameraActive(true);
      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          setScannedCode(decodedText.trim());
          void stopCamera();
        },
        () => {
          // Ignore per-frame decode misses
        }
      );
    } catch {
      setCameraActive(false);
      setCameraError(
        'Camera access unavailable on this device/browser. Upload a QR image or use a quick demo scan below.'
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError(null);
    try {
      await stopCamera();
      const reader = new Html5Qrcode('qr-file-temp');
      const result = await reader.scanFile(file, true);
      setScannedCode(result.trim());
      reader.clear();
    } catch {
      setCameraError('Could not read a valid QR code from that image. Try a clearer crop.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const matchedBerth = scannedCode
    ? berths.find((b) => b.bagQrCode && b.bagQrCode.toLowerCase() === scannedCode.toLowerCase())
    : undefined;

  const unassignedBerths = berths.filter((b) => b.status === 'unassigned');
  const genTargetBerth = berths.find((b) => b.id === genBerthId);
  const genPayload = genTargetBerth
    ? genTargetBerth.bagQrCode || `RL-22436-${genTargetBerth.berthNo}-NEW`
    : '';

  const handleConfirmAction = () => {
    if (!scannedCode) return;
    if (matchedBerth) {
      onQuickReturn(matchedBerth.id);
      setScannedCode(null);
      onClose();
    } else if (selectedBerthId) {
      onIssueBag(selectedBerthId, scannedCode);
      setScannedCode(null);
      onClose();
    }
  };

  const handleDownloadQr = () => {
    if (!genQrDataUrl || !genPayload) return;
    const link = document.createElement('a');
    link.href = genQrDataUrl;
    link.download = `${genPayload}.png`;
    link.click();
  };

  return (
    <div className="qr-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="QR Scanner and Generator">
      <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
        <div className="qr-modal__head">
          <div className="qr-modal__tabs">
            <button
              type="button"
              id="qr-tab-scan"
              className={`qr-tab ${tab === 'scan' ? 'is-active' : ''}`}
              onClick={() => setTab('scan')}
            >
              <ScanLine size={15} />
              Scan Bedroll QR
            </button>
            <button
              type="button"
              id="qr-tab-generate"
              className={`qr-tab ${tab === 'generate' ? 'is-active' : ''}`}
              onClick={() => setTab('generate')}
            >
              <QrCode size={15} />
              Generate Label
            </button>
          </div>
          <button type="button" className="qr-modal__close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="qr-modal__body">
          {tab === 'scan' ? (
            <>
              {!scannedCode ? (
                <>
                  <div className="qr-viewport-wrap">
                    <div id="qr-reader-viewport" className="qr-viewport" />
                    <div id="qr-file-temp" style={{ display: 'none' }} />
                    {!cameraActive && (
                      <div className="qr-viewport-idle">
                        <div className="qr-frame-corners" aria-hidden="true" />
                        <Camera size={32} />
                        <p>Start live camera or upload a QR photo</p>
                        <div className="qr-idle-actions">
                          <button type="button" className="btn btn-primary btn-sm" onClick={startCamera}>
                            <Camera size={15} />
                            Start Camera
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Upload size={15} />
                            Upload Image
                          </button>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileUpload}
                            hidden
                          />
                        </div>
                      </div>
                    )}
                    {cameraActive && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm qr-stop-btn"
                        onClick={stopCamera}
                      >
                        <CameraOff size={14} />
                        Stop Camera
                      </button>
                    )}
                  </div>

                  {cameraError && <p className="qr-error">{cameraError}</p>}

                  <form
                    className="qr-manual-row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (manualCode.trim()) setScannedCode(manualCode.trim().toUpperCase());
                    }}
                  >
                    <input
                      type="text"
                      className="qr-input mono"
                      placeholder="Enter bag QR manually (e.g. RL-22436-B2-1099)"
                      value={manualCode}
                      onChange={(e) => setManualCode(e.target.value)}
                    />
                    <button type="submit" className="btn btn-secondary btn-sm">
                      Lookup
                    </button>
                  </form>

                  <div className="qr-demo-section">
                    <span className="qr-demo-label">
                      <Zap size={13} />
                      Quick demo scans (no camera needed)
                    </span>
                    <div className="qr-demo-chips">
                      <button
                        type="button"
                        className="qr-chip"
                        id="demo-scan-issue-btn"
                        onClick={() => setScannedCode(`RL-22436-B2-${Math.floor(2000 + Math.random() * 900)}`)}
                      >
                        + New Unassigned Bag
                      </button>
                      <button
                        type="button"
                        className="qr-chip is-warn"
                        id="demo-scan-return-btn"
                        onClick={() => setScannedCode('RL-22436-B2-1003')}
                      >
                        Return Due: B2-07
                      </button>
                      <button
                        type="button"
                        className="qr-chip is-warn"
                        onClick={() => setScannedCode('RL-22436-B2-1012')}
                      >
                        Return Due: B2-28
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="qr-result">
                  <div className="qr-result__badge">
                    <CheckCircle2 size={20} />
                    <div>
                      <span className="qr-result__label">QR DETECTED</span>
                      <strong className="mono">{scannedCode}</strong>
                    </div>
                  </div>

                  {matchedBerth ? (
                    <div className="qr-result__panel">
                      <p className="qr-result__heading">
                        Linked to <strong>{matchedBerth.berthNo}</strong>{' '}
                        <span className="badge badge-blue mono">PNR {matchedBerth.maskedPnrRef}</span>
                      </p>
                      <p className="qr-result__sub">
                        Deboarding at <strong>{matchedBerth.deboardStationName} ({matchedBerth.deboardStationCode})</strong>.
                        Current status: <strong>{matchedBerth.status.replace('_', ' ')}</strong>.
                      </p>
                      <div className="qr-result__privacy">
                        Passenger name &amp; phone stay hidden for privacy.
                      </div>
                    </div>
                  ) : (
                    <div className="qr-result__panel">
                      <p className="qr-result__heading">New Bedroll Bag — Assign to Berth</p>
                      <p className="qr-result__sub">
                        Select a vacant berth below. Only the masked seat code will appear on staff devices.
                      </p>
                      <label className="qr-select-label" htmlFor="assign-berth-select">
                        Target Berth
                      </label>
                      <select
                        id="assign-berth-select"
                        className="qr-input"
                        value={selectedBerthId}
                        onChange={(e) => setSelectedBerthId(e.target.value)}
                      >
                        {(unassignedBerths.length ? unassignedBerths : berths).map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.berthNo} ({b.berthType}) — Deboard {b.deboardStationCode} • PNR {b.maskedPnrRef}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="qr-result__actions">
                    <button type="button" className="btn btn-secondary" onClick={() => setScannedCode(null)}>
                      Scan Another
                    </button>
                    <button
                      type="button"
                      id="qr-confirm-btn"
                      className="btn btn-primary"
                      onClick={handleConfirmAction}
                    >
                      {matchedBerth ? 'Verify Complete Return' : 'Assign Bag to Berth'}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="qr-gen">
              <div className="qr-gen__preview">
                <div className="qr-label-card">
                  <div className="qr-label-card__head">
                    <span>RAILLINEN • 22436</span>
                    <span className="mono">{genTargetBerth?.berthNo}</span>
                  </div>
                  {genQrDataUrl && <img src={genQrDataUrl} alt={`QR code for ${genPayload}`} />}
                  <strong className="mono qr-label-card__id">{genPayload}</strong>
                  <p className="qr-label-card__note">
                    Return 30 min before arrival. Missing items are deducted from your coach attendant&apos;s pay.
                  </p>
                </div>
              </div>

              <div className="qr-gen__controls">
                <label className="qr-select-label" htmlFor="gen-berth-select">
                  Choose Berth / Bag to Generate
                </label>
                <select
                  id="gen-berth-select"
                  className="qr-input"
                  value={genBerthId}
                  onChange={(e) => setGenBerthId(e.target.value)}
                >
                  {berths.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.berthNo} — {b.bagQrCode || 'New Unassigned Bag'}
                    </option>
                  ))}
                </select>
                <p className="qr-result__sub">
                  Contains only a random asset token — zero passenger details are ever encoded inside the QR image.
                </p>
                <button type="button" className="btn btn-primary" onClick={handleDownloadQr}>
                  <Download size={16} />
                  Download Printable PNG
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
