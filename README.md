# Factory Asset Tracker – Prototype 1

Local-first factory asset tracking prototype built with React + TypeScript, Tailwind v4 (alpha), sql.js (SQLite in WASM), and IndexedDB persistence.

## Features in Prototype 1
- Local auth stub with seeded admin (`admin@example.com` / `admin123!`).
- SQLite (sql.js) with migrations, autosave to IndexedDB every 5s and on unload.
- Asset registration: create, list, delete with UID auto-generation and QR code popup.
- Backup and restore: export/import the SQLite database blob.
- Layout with sidebar/topbar, dashboard placeholder.

## Scripts
- `npm install`
- `npm run dev` – start Vite dev server.
- `npm run build` – type-check and build.
- `npm run preview` – preview production build.
- `npm run lint` – type-check only.

## Notes
- Tailwind v4 alpha via `@tailwindcss/vite`; keep dependencies aligned if updating.
- Data never leaves the browser. Export the DB for backups.
- QR code encodes the asset detail URL; routing is guarded by local auth.
