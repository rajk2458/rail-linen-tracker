/**
 * RailLinen Backend API (Simple Single-File Express Server)
 *
 * Uses a local JSON file (./data/store.json) so you can run it right away
 * with ZERO database setup. Swap readStore()/writeStore() with MongoDB or
 * PostgreSQL when you're ready for production.
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json());

// Replacement cost rates (INR) used when items are flagged missing
const ITEM_COSTS = {
  bedsheet1: 198,
  bedsheet2: 198,
  blanket: 343,
  pillow: 115,
  pillowCover: 55,
};

// Station GPS coordinates for offline 30-min geofence download
const ROUTE_STOPS = [
  { code: 'NDLS', name: 'New Delhi', kmFromOrigin: 0, lat: 28.6429, lng: 77.2191 },
  { code: 'CNB', name: 'Kanpur Central', kmFromOrigin: 440, lat: 26.4539, lng: 80.3512 },
  { code: 'PRYJ', name: 'Prayagraj Jn', kmFromOrigin: 634, lat: 25.4448, lng: 81.8299 },
  { code: 'BSB', name: 'Varanasi Jn', kmFromOrigin: 759, lat: 25.3264, lng: 82.9866 },
];

// Simple local JSON file store
const DATA_DIR = path.join(__dirname, 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

const SEED_DATA = {
  berths: [
    {
      id: 'b-03',
      trainNo: '22436',
      coach: 'B2',
      berthNo: 'B2-07',
      berthType: 'SL',
      maskedPnrRef: '••7740',
      bagQrCode: 'RL-22436-B2-1003',
      deboardStationCode: 'CNB',
      deboardStationName: 'Kanpur Central',
      status: 'due_soon',
      items: { bedsheet1: true, bedsheet2: true, blanket: true, pillow: true, pillowCover: true },
      issuedAt: '06:16',
      returnedAt: null,
      smsSent: false,
    },
    {
      id: 'b-06',
      trainNo: '22436',
      coach: 'B2',
      berthNo: 'B2-14',
      berthType: 'UB',
      maskedPnrRef: '••6513',
      bagQrCode: null,
      deboardStationCode: 'PRYJ',
      deboardStationName: 'Prayagraj Jn',
      status: 'unassigned',
      items: { bedsheet1: false, bedsheet2: false, blanket: false, pillow: false, pillowCover: false },
      issuedAt: null,
      returnedAt: null,
      smsSent: false,
    },
  ],
  logs: [],
};

function readStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_FILE)) {
    fs.writeFileSync(STORE_FILE, JSON.stringify(SEED_DATA, null, 2));
  }
  return JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
}

function writeStore(data) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2));
}

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * Privacy filter: strips any passenger PII before sending chart data to staff devices.
 */
function maskBerth(berth) {
  return {
    id: berth.id,
    coach: berth.coach,
    berthNo: berth.berthNo,
    berthType: berth.berthType,
    maskedPnrRef: berth.maskedPnrRef,
    bagQrCode: berth.bagQrCode,
    deboardStationCode: berth.deboardStationCode,
    deboardStationName: berth.deboardStationName,
    status: berth.status,
    items: berth.items,
    issuedAt: berth.issuedAt,
    returnedAt: berth.returnedAt,
    pendingSync: false,
    smsSent: berth.smsSent,
  };
}

// ---------------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------------

// 1. Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'RailLinen API', time: new Date().toISOString() });
});

// 2. Download privacy-masked coach chart + station GPS bundle (for offline caching)
app.get('/api/chart/:trainNo/:coach', (req, res) => {
  const { trainNo, coach } = req.params;
  const store = readStore();
  const berths = store.berths
    .filter((b) => b.trainNo === trainNo && b.coach.toUpperCase() === coach.toUpperCase())
    .map(maskBerth);

  res.json({
    trainNo,
    coach: coach.toUpperCase(),
    privacyMode: 'BERTH_ONLY_NO_PII',
    stops: ROUTE_STOPS,
    berths,
  });
});

// 3. Issue a sealed QR bedroll bag to a berth
app.post('/api/bedroll/issue', (req, res) => {
  const { berthId, bagQrCode } = req.body || {};
  if (!berthId || !bagQrCode) {
    return res.status(400).json({ error: 'berthId and bagQrCode are required.' });
  }

  const store = readStore();
  const berth = store.berths.find((b) => b.id === berthId);
  if (!berth) return res.status(404).json({ error: 'Berth not found.' });

  berth.bagQrCode = String(bagQrCode).trim();
  berth.status = 'issued';
  berth.issuedAt = nowTime();
  berth.returnedAt = null;
  berth.items = { bedsheet1: true, bedsheet2: true, blanket: true, pillow: true, pillowCover: true };

  store.logs.unshift({
    id: `log-${Date.now()}`,
    timestamp: nowTime(),
    type: 'scan_issue',
    message: `Issued bag ${berth.bagQrCode} to ${berth.berthNo} (masked PNR ${berth.maskedPnrRef})`,
    berthNo: berth.berthNo,
    synced: true,
  });

  writeStore(store);
  res.json({ ok: true, berth: maskBerth(berth) });
});

// 4. Verify complete bedroll return & trigger passenger receipt
app.post('/api/bedroll/return', (req, res) => {
  const { berthId } = req.body || {};
  if (!berthId) return res.status(400).json({ error: 'berthId is required.' });

  const store = readStore();
  const berth = store.berths.find((b) => b.id === berthId);
  if (!berth) return res.status(404).json({ error: 'Berth not found.' });

  berth.status = 'returned';
  berth.returnedAt = nowTime();
  berth.smsSent = true;
  berth.items = { bedsheet1: true, bedsheet2: true, blanket: true, pillow: true, pillowCover: true };

  store.logs.unshift({
    id: `log-${Date.now()}`,
    timestamp: nowTime(),
    type: 'scan_return',
    message: `Complete return verified for ${berth.berthNo} • Receipt queued`,
    berthNo: berth.berthNo,
    synced: true,
  });

  writeStore(store);
  res.json({ ok: true, receiptSent: true, berth: maskBerth(berth) });
});

// 5. Flag missing individual item(s) and calculate replacement value
app.post('/api/bedroll/flag-missing', (req, res) => {
  const { berthId, items } = req.body || {};
  if (!berthId || !items) {
    return res.status(400).json({ error: 'berthId and items checklist are required.' });
  }

  const store = readStore();
  const berth = store.berths.find((b) => b.id === berthId);
  if (!berth) return res.status(404).json({ error: 'Berth not found.' });

  const missingKeys = Object.keys(ITEM_COSTS).filter((k) => items[k] === false);
  const replacementCostInr = missingKeys.reduce((sum, k) => sum + ITEM_COSTS[k], 0);

  berth.items = { ...berth.items, ...items };
  berth.status = 'missing';
  berth.returnedAt = nowTime();
  berth.smsSent = true;

  store.logs.unshift({
    id: `log-${Date.now()}`,
    timestamp: nowTime(),
    type: 'missing',
    message: `Flagged ${missingKeys.length} missing item(s) on ${berth.berthNo} (₹${replacementCostInr})`,
    berthNo: berth.berthNo,
    synced: true,
  });

  writeStore(store);
  res.json({ ok: true, missingItems: missingKeys, replacementCostInr, berth: maskBerth(berth) });
});

// 6. Bulk sync queued offline events when train reconnects to network
app.post('/api/sync', (req, res) => {
  const events = Array.isArray(req.body?.events) ? req.body.events : [];
  const store = readStore();

  for (const evt of events) {
    store.logs.unshift({
      id: evt.id || `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: evt.timestamp || nowTime(),
      type: evt.type || 'sync',
      message: evt.message || 'Offline event synced',
      berthNo: evt.berthNo,
      synced: true,
    });
  }

  store.logs = store.logs.slice(0, 100);
  writeStore(store);
  res.json({ ok: true, syncedCount: events.length });
});

// 7. Read recent activity log
app.get('/api/logs', (_req, res) => {
  const store = readStore();
  res.json({ logs: store.logs });
});

// 8. List staff complaint reports
app.get('/api/reports', (_req, res) => {
  const store = readStore();
  res.json({ reports: store.reports || [] });
});

// 9. Register a new staff complaint report
app.post('/api/reports', (req, res) => {
  const { trainNo, coach, berthNo, category, items, severity, description, staffCode } = req.body || {};
  if (!description || !category) {
    return res.status(400).json({ error: 'category and description are required.' });
  }

  const store = readStore();
  store.reports = store.reports || [];
  const report = {
    id: `rep-${Date.now()}`,
    ticketId: `RL-RPT-${1042 + store.reports.length}`,
    trainNo: trainNo || '22436',
    coach: coach || 'B2',
    berthNo: berthNo || 'General',
    category,
    items: Array.isArray(items) ? items : [],
    severity: severity || 'medium',
    description: String(description).trim(),
    staffCode: staffCode || 'STAFF',
    timestamp: nowTime(),
    status: 'open',
    synced: true,
  };

  store.reports.unshift(report);
  store.logs.unshift({
    id: `log-${Date.now()}`,
    timestamp: nowTime(),
    type: 'report',
    message: `Complaint ${report.ticketId}: ${report.category} at ${report.coach}/${report.berthNo}`,
    berthNo: report.berthNo,
    synced: true,
  });

  writeStore(store);
  res.status(201).json({ ok: true, report });
});

app.listen(PORT, () => {
  console.log(`RailLinen API running on http://localhost:${PORT}`);
});
