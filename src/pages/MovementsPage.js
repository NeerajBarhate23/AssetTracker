import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { movementStatusPill } from "../components/StatusBadge";
import { approveMovement, completeMovement, createMovement, dispatchMovement, getAssetOptions, listMovements, rejectMovement, } from "../lib/movements";
import { listActivities } from "../lib/activities";
import { useSessionStore } from "../stores/session";
import { canManageMovements } from "../lib/permissions";
export function MovementsPage() {
    const user = useSessionStore((s) => s.user);
    const [assets, setAssets] = useState([]);
    const [movements, setMovements] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activityLoading, setActivityLoading] = useState(true);
    const [form, setForm] = useState({ assetId: "", toLocation: "", reason: "", fromLocation: "", slaHours: "24" });
    const [banner, setBanner] = useState(null);
    const [useCustomDestination, setUseCustomDestination] = useState(false);
    const [statusFilter, setStatusFilter] = useState("all");
    const [riskFilter, setRiskFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [toasts, setToasts] = useState([]);
    useEffect(() => {
        void refresh();
    }, []);
    useEffect(() => {
        function onKey(e) {
            if (e.key === "Escape") {
                setSelected(null);
            }
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);
    async function refresh() {
        setLoading(true);
        setActivityLoading(true);
        const [assetOptions, movementRows, activityRows] = await Promise.all([
            getAssetOptions(),
            listMovements(),
            listActivities(15),
        ]);
        setAssets(assetOptions);
        setMovements(movementRows);
        setActivities(activityRows);
        setLoading(false);
        setActivityLoading(false);
    }
    function pushToast(message, tone = "ok") {
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, message, tone }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2600);
    }
    function selectAsset(assetId) {
        const asset = assets.find((a) => a.id === assetId);
        setForm((f) => ({ ...f, assetId, fromLocation: asset?.location ?? "" }));
    }
    async function submitRequest(e) {
        e.preventDefault();
        if (!form.assetId || !form.toLocation.trim() || !form.reason.trim()) {
            setBanner("Please fill required fields.");
            return;
        }
        const parsedSla = Number(form.slaHours);
        const slaHours = Number.isFinite(parsedSla) && parsedSla > 0 ? parsedSla : undefined;
        await createMovement({
            asset_id: form.assetId,
            to_location: form.toLocation.trim(),
            from_location: form.fromLocation || null,
            request_reason: form.reason.trim(),
            requested_by: user?.id ?? null,
            sla_hours: slaHours,
        });
        pushToast("Movement request submitted.", "ok");
        setForm({ assetId: "", toLocation: "", reason: "", fromLocation: "", slaHours: "24" });
        await refresh();
    }
    async function doApprove(id) {
        await approveMovement(id, user?.id ?? null);
        pushToast("Movement approved.", "ok");
        await refresh();
    }
    async function doReject(id) {
        const reason = window.prompt("Rejection reason?") || "";
        if (!reason.trim())
            return;
        await rejectMovement(id, user?.id ?? null, reason.trim());
        pushToast("Movement rejected.", "warn");
        await refresh();
    }
    async function doDispatch(id) {
        await dispatchMovement(id, user?.id ?? null);
        pushToast("Marked in transit.", "ok");
        await refresh();
    }
    async function doComplete(id) {
        await completeMovement(id, user?.id ?? null);
        pushToast("Movement completed and location updated.", "ok");
        await refresh();
    }
    const emptyState = useMemo(() => !loading && movements.length === 0, [loading, movements.length]);
    const destinationOptions = useMemo(() => Array.from(new Set(assets.map((a) => a.location).filter((loc) => loc && loc.trim()))), [assets]);
    const filteredMovements = useMemo(() => {
        const term = search.trim().toLowerCase();
        return movements.filter((m) => {
            const risk = slaRisk(m.request_at, m.sla_deadline_at, m.status);
            if (riskFilter === "overdue" && risk !== "overdue")
                return false;
            if (riskFilter === "at_risk" && risk !== "at_risk")
                return false;
            if (statusFilter !== "all" && m.status !== statusFilter)
                return false;
            if (!term)
                return true;
            const asset = assets.find((a) => a.id === m.asset_id);
            const hay = [asset?.name ?? "", asset?.uid ?? "", m.to_location ?? "", m.from_location ?? ""]
                .join(" ")
                .toLowerCase();
            return hay.includes(term);
        });
    }, [assets, movements, riskFilter, search, statusFilter]);
    const riskSummary = useMemo(() => {
        let atRisk = 0;
        let overdue = 0;
        movements.forEach((m) => {
            const risk = slaRisk(m.request_at, m.sla_deadline_at, m.status);
            if (risk === "at_risk")
                atRisk += 1;
            if (risk === "overdue")
                overdue += 1;
        });
        return { atRisk, overdue };
    }, [movements]);
    useEffect(() => {
        if (riskSummary.overdue > 0) {
            pushToast(`${riskSummary.overdue} movement(s) overdue`, "warn");
        }
    }, [riskSummary.overdue]);
    const canAct = canManageMovements(user?.role);
    const canApprove = canAct;
    const canDispatch = canAct;
    const canComplete = canAct;
    return (_jsxs("div", { className: "space-y-6", children: [_jsx("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3", children: _jsxs("div", { children: [_jsx("h1", { className: "text-lg font-semibold text-white", children: "Movements" }), _jsx("p", { className: "text-sm text-slate-200", children: "Request, approve, and track asset movements." })] }) }), banner ? _jsx("div", { className: "rounded-md border border-amber-300/60 bg-amber-100/20 px-3 py-2 text-sm text-amber-50", children: banner }) : null, _jsx(ToastStack, { toasts: toasts }), _jsxs("div", { className: "grid gap-6 lg:grid-cols-3", children: [_jsxs("div", { className: "lg:col-span-2 space-y-6", children: [_jsxs("section", { className: "card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-base font-semibold text-white", children: "New Movement Request" }), _jsx("p", { className: "text-sm text-slate-200", children: "Choose an asset, destination, reason, and SLA target." })] }), _jsx("span", { className: "rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600", children: "~30s" })] }), _jsxs("form", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", onSubmit: submitRequest, children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Asset *" }), _jsxs(Select, { value: form.assetId ? String(form.assetId) : "", onChange: (e) => selectAsset(Number(e.target.value)), required: true, className: "bg-slate-800/60 text-slate-50", children: [_jsx("option", { value: "", disabled: true, children: "Select asset" }), assets.map((a) => (_jsxs("option", { value: a.id, children: [a.name, " (", a.uid, ")"] }, a.id)))] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Current Location" }), _jsx(Input, { value: form.fromLocation, placeholder: "From", readOnly: true, className: "bg-slate-800/60 text-slate-50" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Destination *" }), _jsxs(Select, { value: useCustomDestination ? "__custom" : form.toLocation, onChange: (e) => {
                                                            const val = e.target.value;
                                                            if (val === "__custom") {
                                                                setUseCustomDestination(true);
                                                                setForm((f) => ({ ...f, toLocation: "" }));
                                                            }
                                                            else {
                                                                setUseCustomDestination(false);
                                                                setForm((f) => ({ ...f, toLocation: val }));
                                                            }
                                                        }, required: true, className: "bg-slate-800/60 text-slate-50", children: [_jsx("option", { value: "", disabled: true, children: "Select destination" }), destinationOptions.map((loc) => (_jsx("option", { value: loc, children: loc }, loc))), _jsx("option", { value: "__custom", children: "Other (specify)" })] }), useCustomDestination ? (_jsx(Input, { className: "mt-2 bg-slate-800/60 text-slate-50", placeholder: "Enter destination", value: form.toLocation, onChange: (e) => setForm((f) => ({ ...f, toLocation: e.target.value })), required: true })) : null] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "SLA (hours)" }), _jsx(Input, { type: "number", min: 1, max: 168, step: 0.5, value: form.slaHours, onChange: (e) => setForm((f) => ({ ...f, slaHours: e.target.value })), placeholder: "e.g., 24", className: "bg-slate-800/60 text-slate-50" }), _jsx("p", { className: "text-[11px] text-slate-400", children: "Leave blank to use default (24h)." })] }), _jsxs("div", { className: "space-y-2 md:col-span-2", children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Reason *" }), _jsx(Textarea, { rows: 2, value: form.reason, onChange: (e) => setForm((f) => ({ ...f, reason: e.target.value })), required: true, placeholder: "Why is this asset moving?", className: "bg-slate-800/60 text-slate-50" })] }), _jsx("div", { className: "md:col-span-2 flex justify-end gap-3", children: _jsx(Button, { type: "submit", variant: "outline", children: "Submit Request" }) })] })] }), _jsxs("section", { className: "card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 shadow-xl", children: [_jsxs("div", { className: "flex items-center justify-between px-4 py-3", children: [_jsxs("div", { children: [_jsx("div", { className: "text-sm font-semibold text-slate-100", children: "Movement Queue" }), _jsx("div", { className: "text-xs text-slate-300", children: "SLA default 24h (override per request); autosave every 5s" })] }), _jsxs("div", { className: "flex items-center gap-2 text-xs text-slate-300", children: [_jsxs("span", { className: "rounded-full bg-amber-500/20 px-2 py-1 text-amber-100", children: ["At risk: ", riskSummary.atRisk] }), _jsxs("span", { className: "rounded-full bg-rose-500/20 px-2 py-1 text-rose-100", children: ["Overdue: ", riskSummary.overdue] }), _jsxs("span", { children: [movements.length, " open"] })] })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-3 px-4 pb-3", children: [_jsx(StatusFilters, { value: statusFilter, onChange: setStatusFilter }), _jsx(RiskFilters, { value: riskFilter, onChange: setRiskFilter }), _jsx("div", { className: "flex items-center gap-2", children: _jsx(Input, { value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Search asset, UID, destination", className: "bg-slate-800/60 text-slate-50 h-9" }) })] }), _jsxs("div", { className: "overflow-x-auto", children: [_jsxs("table", { className: "min-w-full text-sm", children: [_jsx("thead", { className: "bg-slate-800/70 text-left text-slate-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2 font-medium", children: "Asset" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "From" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "To" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Status" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Requested" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "SLA" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Actions" })] }) }), _jsx("tbody", { children: loading ? ([...Array(3)].map((_, idx) => (_jsxs("tr", { className: "border-t border-slate-800/70 animate-pulse", children: [_jsxs("td", { className: "px-4 py-3", children: [_jsx("div", { className: "h-3 w-28 rounded bg-slate-100" }), _jsx("div", { className: "mt-2 h-2 w-16 rounded bg-slate-100" })] }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-3 w-16 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-3 w-16 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-3 w-14 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-3 w-20 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-2 w-24 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-8 w-24 rounded bg-slate-100" }) })] }, `skeleton-${idx}`)))) : (filteredMovements.map((m) => (_jsxs("tr", { className: "border-t border-slate-800/60 cursor-pointer hover:bg-slate-800/40", onClick: () => setSelected(m), children: [_jsxs("td", { className: "px-4 py-2 text-slate-50 font-medium", children: [assets.find((a) => a.id === m.asset_id)?.name ?? "Asset", _jsx("div", { className: "text-xs text-slate-500", children: assets.find((a) => a.id === m.asset_id)?.uid ?? "" })] }), _jsx("td", { className: "px-4 py-2 text-slate-200", children: m.from_location ?? "—" }), _jsx("td", { className: "px-4 py-2 text-slate-200", children: m.to_location ?? "—" }), _jsx("td", { className: "px-4 py-2", children: movementStatusPill(m.status) }), _jsx("td", { className: "px-4 py-2 text-xs text-slate-300", children: m.request_at ? new Date(m.request_at).toLocaleString() : "—" }), _jsx("td", { className: "px-4 py-2 text-xs text-slate-300", children: _jsx(SlaCell, { requestAt: m.request_at, deadline: m.sla_deadline_at, status: m.status }) }), _jsx("td", { className: "px-4 py-2", children: _jsx(ActionButtons, { status: m.status, canApprove: canApprove, canDispatch: canDispatch, canComplete: canComplete, onApprove: () => void doApprove(m.id), onReject: () => void doReject(m.id), onDispatch: () => void doDispatch(m.id), onComplete: () => void doComplete(m.id) }) })] }, m.id)))) })] }), emptyState && !loading ? (_jsx("div", { className: "p-6 text-center text-sm text-slate-500", children: "No movements yet. Submit a request to begin." })) : null] })] })] }), _jsxs("section", { className: "card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl lg:col-span-1", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-sm font-semibold text-white", children: "Recent Activity" }), _jsx("p", { className: "text-xs text-slate-200", children: "Movements and approvals" })] }), _jsx("span", { className: "text-2xl", children: "\uD83D\uDCE1" })] }), _jsx("div", { className: "mt-4 space-y-3", children: activityLoading ? ([...Array(4)].map((_, idx) => (_jsxs("div", { className: "animate-pulse space-y-2", children: [_jsx("div", { className: "h-3 w-32 rounded bg-slate-100" }), _jsx("div", { className: "h-2 w-20 rounded bg-slate-100" })] }, `act-skeleton-${idx}`)))) : activities.length === 0 ? (_jsx("div", { className: "rounded-lg border border-dashed border-slate-700 bg-slate-800/50 px-3 py-4 text-xs text-slate-300", children: "Activity will appear as movements are processed." })) : (activities.map((act) => (_jsxs("div", { className: "rounded-lg border border-slate-700/60 bg-slate-800/60 px-3 py-2", children: [_jsx("div", { className: "text-xs font-semibold text-slate-100", children: formatAction(act.action) }), _jsx("div", { className: "text-[11px] text-slate-400", children: new Date(act.created_at).toLocaleString() })] }, act.id)))) })] })] }), _jsx(MovementDrawer, { movement: selected, asset: selected ? assets.find((a) => a.id === selected.asset_id) ?? null : null, activities: selected ? activities.filter((a) => a.entity_id === selected.id && a.entity_type === "movement") : [], onClose: () => setSelected(null) })] }));
}
function formatAction(action) {
    const map = {
        movement_requested: "Movement requested",
        movement_approved: "Movement approved",
        movement_rejected: "Movement rejected",
        movement_in_transit: "Marked in transit",
        movement_completed: "Movement completed",
    };
    return map[action] ?? action;
}
function SlaCell({ requestAt, deadline, status }) {
    if (!deadline || !requestAt)
        return _jsx("span", { children: "\u2014" });
    const { label, pct, breached, atRisk } = slaProgress(requestAt, deadline);
    return (_jsxs("div", { className: "space-y-1 min-w-[120px]", children: [_jsx("div", { className: "h-2 w-full rounded-full bg-slate-100", children: _jsx("div", { className: "h-2 rounded-full " +
                        (breached ? "bg-rose-500" : status === "completed" ? "bg-green-500" : atRisk ? "bg-amber-500" : "bg-emerald-500"), style: { width: `${pct}%` } }) }), _jsx("div", { className: "text-[11px] text-slate-300", children: label })] }));
}
function slaProgress(requestAt, deadline) {
    const start = new Date(requestAt).getTime();
    const end = new Date(deadline).getTime();
    const now = Date.now();
    const total = end - start;
    const elapsed = now - start;
    const pct = total > 0 ? Math.max(0, Math.min(100, (elapsed / total) * 100)) : 100;
    const remainingMs = end - now;
    const remainingHours = remainingMs / (1000 * 60 * 60);
    const breached = remainingMs <= 0 && pct >= 100;
    const atRisk = !breached && remainingHours <= 4; // threshold for "at risk"
    const label = breached ? "SLA breached" : `${remainingHours.toFixed(1)}h left`;
    return { pct, breached, atRisk, label, remainingHours };
}
function slaRisk(requestAt, deadline, status) {
    if (!requestAt || !deadline)
        return "all";
    if (status === "completed")
        return "all";
    const { breached, atRisk } = slaProgress(requestAt, deadline);
    if (breached)
        return "overdue";
    if (atRisk)
        return "at_risk";
    return "all";
}
function ActionButtons({ status, canApprove, canDispatch, canComplete, onApprove, onReject, onDispatch, onComplete }) {
    if (status === "pending") {
        return (_jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx(Button, { size: "sm", variant: "outline", onClick: onApprove, disabled: !canApprove, children: "Approve" }), _jsx(Button, { size: "sm", variant: "outline", onClick: onReject, disabled: !canApprove, children: "Reject" })] }));
    }
    if (status === "approved") {
        return (_jsx("div", { className: "flex flex-wrap gap-2", children: _jsx(Button, { size: "sm", variant: "outline", onClick: onDispatch, disabled: !canDispatch, children: "Mark Dispatch" }) }));
    }
    if (status === "in_transit") {
        return (_jsx("div", { className: "flex flex-wrap gap-2", children: _jsx(Button, { size: "sm", variant: "outline", onClick: onComplete, disabled: !canComplete, children: "Receive" }) }));
    }
    return _jsx("span", { className: "text-xs text-slate-500", children: "\u2014" });
}
function StatusFilters({ value, onChange }) {
    const options = [
        { value: "all", label: "All" },
        { value: "pending", label: "Pending" },
        { value: "approved", label: "Approved" },
        { value: "in_transit", label: "In transit" },
        { value: "completed", label: "Completed" },
        { value: "rejected", label: "Rejected" },
    ];
    return (_jsx("div", { className: "flex flex-wrap gap-2", children: options.map((opt) => (_jsx("button", { type: "button", onClick: () => onChange(opt.value), className: "rounded-full border px-3 py-1 text-xs font-semibold transition " +
                (value === opt.value
                    ? "border-amber-300 bg-amber-200/10 text-amber-100"
                    : "border-slate-700 bg-slate-800/60 text-slate-200 hover:border-slate-500"), children: opt.label }, opt.value))) }));
}
function RiskFilters({ value, onChange }) {
    const options = [
        { value: "all", label: "All SLA" },
        { value: "at_risk", label: "At risk (<4h)" },
        { value: "overdue", label: "Overdue" },
    ];
    return (_jsx("div", { className: "flex flex-wrap gap-2", children: options.map((opt) => (_jsx("button", { type: "button", onClick: () => onChange(opt.value), className: "rounded-full border px-3 py-1 text-xs font-semibold transition " +
                (value === opt.value
                    ? "border-rose-300 bg-rose-200/10 text-rose-100"
                    : "border-slate-700 bg-slate-800/60 text-slate-200 hover:border-slate-500"), children: opt.label }, opt.value))) }));
}
function MovementDrawer({ movement, asset, activities, onClose }) {
    if (!movement)
        return null;
    return (_jsx("div", { className: "fixed inset-0 z-40 flex justify-end bg-black/40", children: _jsxs("div", { className: "relative w-full max-w-md bg-slate-900/95 text-slate-50 border-l border-slate-700 shadow-2xl", children: [_jsxs("div", { className: "flex items-center justify-between px-4 py-3 border-b border-slate-800", children: [_jsxs("div", { children: [_jsx("div", { className: "text-sm uppercase tracking-[0.16em] text-amber-200", children: "Movement" }), _jsx("div", { className: "text-lg font-semibold", children: asset?.name ?? "Asset" }), _jsx("div", { className: "text-xs text-slate-400", children: asset?.uid ?? "" })] }), _jsx(Button, { size: "sm", variant: "outline", onClick: onClose, children: "Close" })] }), _jsxs("div", { className: "space-y-3 p-4 text-sm", children: [_jsx(InfoRow, { label: "From", value: movement.from_location ?? "—" }), _jsx(InfoRow, { label: "To", value: movement.to_location ?? "—" }), _jsx(InfoRow, { label: "Reason", value: movement.request_reason ?? "—" }), _jsx(InfoRow, { label: "Status", value: movementStatusPill(movement.status), inline: true }), movement.rejection_reason ? _jsx(InfoRow, { label: "Rejection Reason", value: movement.rejection_reason }) : null, _jsx(Timeline, { movement: movement }), _jsxs("div", { children: [_jsx("div", { className: "text-xs font-semibold text-slate-200", children: "Activity" }), _jsx("div", { className: "mt-2 space-y-2", children: activities.length === 0 ? (_jsx("div", { className: "text-xs text-slate-500", children: "No activity yet." })) : (activities.map((act) => (_jsxs("div", { className: "rounded border border-slate-800 bg-slate-800/60 px-3 py-2", children: [_jsx("div", { className: "text-xs font-semibold text-slate-100", children: formatAction(act.action) }), _jsx("div", { className: "text-[11px] text-slate-400", children: new Date(act.created_at).toLocaleString() })] }, act.id)))) })] })] })] }) }));
}
function InfoRow({ label, value, inline }) {
    return (_jsxs("div", { className: inline ? "flex items-center gap-2" : "space-y-1", children: [_jsx("div", { className: "text-[11px] uppercase tracking-[0.14em] text-slate-400", children: label }), _jsx("div", { className: "text-sm text-slate-100", children: value })] }));
}
function Timeline({ movement }) {
    const steps = [
        { label: "Requested", at: movement.request_at },
        { label: "Approved", at: movement.approved_at },
        { label: "Dispatched", at: movement.dispatch_at },
        { label: "Received", at: movement.receipt_at },
    ];
    return (_jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "text-xs font-semibold text-slate-200", children: "Timeline" }), _jsx("div", { className: "space-y-1", children: steps.map((s) => (_jsxs("div", { className: "flex items-center justify-between text-xs text-slate-300", children: [_jsx("span", { children: s.label }), _jsx("span", { className: "text-slate-400", children: s.at ? new Date(s.at).toLocaleString() : "—" })] }, s.label))) })] }));
}
function ToastStack({ toasts }) {
    if (!toasts.length)
        return null;
    return (_jsx("div", { className: "fixed bottom-4 right-4 z-50 space-y-2", children: toasts.map((t) => (_jsx("div", { className: `rounded-md px-3 py-2 text-sm shadow-lg border ${t.tone === "ok"
                ? "bg-emerald-500/90 border-emerald-300 text-emerald-50"
                : t.tone === "warn"
                    ? "bg-amber-500/90 border-amber-200 text-amber-50"
                    : "bg-rose-500/90 border-rose-200 text-rose-50"}`, children: t.message }, t.id))) }));
}
