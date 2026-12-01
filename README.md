# Envelope Budget

Offline-first envelope budgeting app. React + TypeScript + Tailwind CSS, mobile-first, no account,
no server. All data (settings, envelopes, transactions, compressed receipt photos) lives in
IndexedDB on the device.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build      # outputs dist/
```

## Wrap for Android (Capacitor)

```bash
npm i -D @capacitor/cli
npm i @capacitor/core @capacitor/android
npx cap add android
npm run build
npx cap sync android
npx cap open android
```

`capacitor.config.ts` is already configured (`appId: com.envelopebudget.app`, `webDir: dist`).
Vite builds with `base: './'` so assets load from the WebView.

## Monetization placeholders (wire these up after export)

| Placeholder | Where |
| --- | --- |
| `isProUser` global state + persistence | `src/store.tsx` (IndexedDB `app` store) |
| Debug Pro toggle | Settings → Debug |
| AdMob 50px banner (Home/History, hidden when Pro) | `src/components/AdBanner.tsx` |
| Billing TODOs (SUBS / INAPP / restore) | `src/screens/PaywallScreen.tsx` |
| Free tier: 3 envelopes, locked export | `src/store.tsx`, `src/screens/HistoryScreen.tsx` |
| Inline receipt photos | `src/db.ts` (`receipts` store), `src/utils/image.ts` |
