import { useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { exportDatabase, importDatabase } from "../lib/sqlite";

export function SettingsPage() {
  const fileInput = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<string>("");

  async function handleExport() {
    const bytes = await exportDatabase();
    const blob = new Blob([bytes], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "factory-asset.db";
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Database exported.");
  }

  async function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    await importDatabase(buf);
    setStatus("Database imported. Reload to see changes.");
  }

  return (
    <div className="space-y-4 text-slate-100">
      <h1 className="text-lg font-semibold text-white">Settings & Backup</h1>
      <div className="rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl card-glass">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" className="border-slate-500 text-slate-50 hover:bg-slate-800" onClick={handleExport}>
              Export DB
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="outline" className="border-slate-500 text-slate-50 hover:bg-slate-800" onClick={() => fileInput.current?.click()}>
                Import DB
              </Button>
              <input
                ref={fileInput}
                type="file"
                accept=".db,application/octet-stream"
                className="hidden"
                onChange={handleImport}
              />
            </div>
            {status ? <span className="text-sm text-slate-200">{status}</span> : null}
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-300">
          Data is stored in SQLite (sql.js) and persisted to IndexedDB every 5 seconds and before unload.
        </p>
      </div>
      <div className="rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl card-glass">
        <div className="text-sm font-semibold text-white">Suggested settings to add</div>
        <ul className="mt-3 space-y-1 text-sm text-slate-200 list-disc list-inside">
          <li>Default SLA hours and reminder thresholds</li>
          <li>Session timeout or lock screen</li>
          <li>Notifications for approvals, SLA at-risk/overdue</li>
          <li>Maintenance reminders cadence</li>
          <li>Export/import data with merge options</li>
        </ul>
      </div>
    </div>
  );
}
