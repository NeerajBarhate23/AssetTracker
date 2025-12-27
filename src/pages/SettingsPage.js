import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { exportDatabase, importDatabase } from "../lib/sqlite";
export function SettingsPage() {
    const fileInput = useRef(null);
    const [status, setStatus] = useState("");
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
    async function handleImport(event) {
        const file = event.target.files?.[0];
        if (!file)
            return;
        const buf = new Uint8Array(await file.arrayBuffer());
        await importDatabase(buf);
        setStatus("Database imported. Reload to see changes.");
    }
    return (_jsxs("div", { className: "space-y-4 text-slate-100", children: [_jsx("h1", { className: "text-lg font-semibold text-white", children: "Settings & Backup" }), _jsxs("div", { className: "rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl card-glass", children: [_jsx("div", { className: "flex flex-col gap-3 md:flex-row md:items-center", children: _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx(Button, { variant: "outline", className: "border-slate-500 text-slate-50 hover:bg-slate-800", onClick: handleExport, children: "Export DB" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Button, { variant: "outline", className: "border-slate-500 text-slate-50 hover:bg-slate-800", onClick: () => fileInput.current?.click(), children: "Import DB" }), _jsx("input", { ref: fileInput, type: "file", accept: ".db,application/octet-stream", className: "hidden", onChange: handleImport })] }), status ? _jsx("span", { className: "text-sm text-slate-200", children: status }) : null] }) }), _jsx("p", { className: "mt-2 text-xs text-slate-300", children: "Data is stored in SQLite (sql.js) and persisted to IndexedDB every 5 seconds and before unload." })] }), _jsxs("div", { className: "rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl card-glass", children: [_jsx("div", { className: "text-sm font-semibold text-white", children: "Suggested settings to add" }), _jsxs("ul", { className: "mt-3 space-y-1 text-sm text-slate-200 list-disc list-inside", children: [_jsx("li", { children: "Default SLA hours and reminder thresholds" }), _jsx("li", { children: "Session timeout or lock screen" }), _jsx("li", { children: "Notifications for approvals, SLA at-risk/overdue" }), _jsx("li", { children: "Maintenance reminders cadence" }), _jsx("li", { children: "Export/import data with merge options" })] })] })] }));
}
