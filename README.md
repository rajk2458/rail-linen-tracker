# RailLinen — Vande Bharat Smart Linen Tracker

An offline-first web application and operations dashboard designed to curb AC coach bedroll & linen theft on Indian Railways (inspired by the July 2026 RTI report showing **1.27 crore missing items worth ₹104.51 crore** over 4 years).

## Key Features

- **Vande Bharat Soap-Bubble Loading Animation (`Three.js`):** Interactive Fresnel iridescent soap-film bubbles forming the aerodynamic Vande Bharat Express silhouette. Move your cursor across the train to lift bubbles, pause to play, or replay anytime from the navbar.
- **3D Vande Bharat Hero & System Architecture:** Full-bleed studio render with subtle parallax, RTI statistics, 4-step offline architecture, and smart hybrid tagging breakdown (`QR Bag + High-Value UHF RFID + Disposable Face Towels`).
- **Operations Dashboard:**
  - Live coach KPIs (`Active Issued`, `Due in ≤30 Min`, `Returned & Verified`, `Flagged Missing`)
  - **Offline GPS Geofence Simulator** — fire 30-minute alerts for upcoming stations (`CNB`, `PRYJ`, `BSB`) without internet
  - **Privacy-Masked Berth Map** — displays only berth numbers and masked PNR refs (never passenger names or phone numbers)
  - **1-Tap Single-Item Return Checklist** — catches missing individual bedsheets, blankets, pillows, or pillow covers without slow per-item QR scanning
  - **Offline Store-and-Forward Queue** — persists scans in `localStorage` and syncs when back online
  - **Priority Divisions Table** — real RTI hotspot divisions (Bikaner, Ranchi, Delhi, Ahmedabad, Tiruchirappalli, etc.)
- **Real QR Scanner & Printable Label Generator:**
  - Live webcam scanning via `html5-qrcode`
  - Upload QR image fallback (desktop-friendly)
  - 1-click demo scans for instant testing
  - Printable QR PNG generator via `qrcode` with zero passenger PII inside the code

## Project Structure

```text
rail-linen-tracker/
├── index.html
├── public/images/
│   ├── vande-bharat-hero.jpg
│   └── smart-bedroll-kit.jpg
└── src/
    ├── main.tsx
    ├── index.css
    ├── types.ts
    ├── App.tsx
    ├── App.css
    ├── data/
    │   └── mockData.ts
    └── components/
        ├── VandeBharatBubbleLoader.tsx  # Three.js Fresnel bubble train loader
        ├── VandeBharatBubbleLoader.css
        ├── Navbar.tsx
        ├── Navbar.css
        ├── HeroSection.tsx              # 3D Vande Bharat hero
        ├── HeroSection.css
        ├── ArchitectureSection.tsx      # 4-step flow & RTI breakdown
        ├── ArchitectureSection.css
        ├── Dashboard.tsx                # Full operations console
        ├── Dashboard.css
        ├── QrScannerModal.tsx           # Camera QR scanner + PNG generator
        ├── QrScannerModal.css
        └── Footer.tsx
```

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

## Roadmap to Hardware Integration

1. **Phase 1 (Current MVP):** Sealed-bag QR handout + offline GPS geofence + 1-tap return checklist + free push receipt.
2. **Phase 2 (RFID Upgrade):** Sew washable UHF RFID chips into high-value items only (blankets ₹343, bedsheets ₹198, pillows ₹115) for 1-second bulk bundle verification. Replace reusable face towels (37% of thefts) with disposable kits.
3. **Phase 3 (Fleet Telemetry):** Connect to Indian Railways' existing RTIS roof-GPS feed over local coach Wi-Fi/BLE to eliminate coach signal blind spots.
