import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { listAssets } from "../lib/assets";
import { listMovements } from "../lib/movements";
export function DashboardPage() {
    const [assets, setAssets] = useState([]);
    const [movements, setMovements] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        void (async () => {
            setLoading(true);
            const [a, m] = await Promise.all([listAssets(), listMovements()]);
            setAssets(a);
            setMovements(m);
            setLoading(false);
        })();
    }, []);
    const stats = useMemo(() => computeStats(assets, movements), [assets, movements]);
    const upcomingMaint = useMemo(() => upcomingMaintenance(assets), [assets]);
    return (_jsxs("div", { className: "space-y-4", children: [_jsx("section", { className: "hero-img h-40 p-4 flex items-end", style: { backgroundImage: "url('https://images.unsplash.com/photo-1581092804185-99fcedf26c7b?auto=format&fit=crop&w=1400&q=80')" }, children: _jsxs("div", { className: "hero-content", children: [_jsx("div", { className: "text-xs uppercase tracking-[0.16em] text-amber-200", children: "Factory control" }), _jsx("h1", { className: "text-2xl font-semibold text-white", children: "Asset intelligence at a glance" }), _jsx("p", { className: "text-sm text-slate-200", children: "Movements, SLA risk, and approvals in one view." })] }) }), _jsxs("div", { className: "grid gap-4 md:grid-cols-2 lg:grid-cols-3", children: [_jsx(Card, { title: "Active assets", metric: loading ? "…" : String(stats.activeAssets), helper: "Status = active", accent: "from-amber-500/90 to-amber-600/80" }), _jsx(Card, { title: "SLA hit rate", metric: loading ? "…" : `${stats.slaHitRate}%`, helper: "Completed within SLA", accent: "from-emerald-500/90 to-emerald-600/80" }), _jsx(Card, { title: "Average cycle time", metric: loading ? "…" : stats.avgCycleTime, helper: "Request \u2192 receipt", accent: "from-sky-500/90 to-sky-600/80" }), _jsx(Card, { title: "At risk / overdue", metric: loading ? "…" : `${stats.atRisk} / ${stats.overdue}`, helper: "SLA risk for open", accent: "from-rose-500/90 to-rose-600/80" }), _jsx(Card, { title: "Open movements", metric: loading ? "…" : String(stats.openMovements), helper: "Pending/approved/in transit", accent: "from-indigo-500/90 to-indigo-600/80" })] }), _jsxs("section", { className: "rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl card-glass", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("div", { className: "text-sm font-semibold text-white", children: "Upcoming maintenance" }), _jsx("div", { className: "text-xs text-slate-300", children: "Next 14 days" })] }), _jsxs("div", { className: "text-xs text-slate-400", children: [upcomingMaint.length, " scheduled"] })] }), upcomingMaint.length === 0 ? (_jsx("div", { className: "mt-4 text-sm text-slate-400", children: "No upcoming maintenance in the next 14 days." })) : (_jsx("div", { className: "mt-4 space-y-2", children: upcomingMaint.map((a) => (_jsxs("div", { className: "rounded-lg border border-slate-800 bg-slate-800/60 px-3 py-2 text-sm text-slate-100", children: [_jsx("div", { className: "font-semibold", children: a.name }), _jsxs("div", { className: "text-xs text-slate-300", children: ["Next maintenance: ", formatDate(a.next_maintenance_date), " \u2022 Location: ", a.location] })] }, a.id))) }))] })] }));
}
function Card({ title, metric, helper, accent }) {
    return (_jsxs("div", { className: "rounded-xl border border-slate-700/50 bg-slate-900/60 p-4 shadow-lg card-glass", children: [_jsx("div", { className: `inline-flex items-center rounded-full bg-gradient-to-r ${accent ?? "from-slate-600 to-slate-700"} px-3 py-1 text-xs font-semibold text-white`, children: title }), _jsx("div", { className: "mt-3 text-3xl font-semibold text-white", children: metric }), helper ? _jsx("div", { className: "mt-1 text-xs text-slate-200", children: helper }) : null] }));
}
function computeStats(assets, movements) {
    const now = Date.now();
    const activeAssets = assets.filter((a) => a.status === "active").length;
    const openMovements = movements.filter((m) => m.status !== "completed" && m.status !== "rejected").length;
    let atRisk = 0;
    let overdue = 0;
    let hits = 0;
    let completed = 0;
    const cycleTimes = [];
    movements.forEach((m) => {
        if (m.status !== "completed" && m.request_at && m.sla_deadline_at) {
            const deadline = new Date(m.sla_deadline_at).getTime();
            const remainingHours = (deadline - now) / (1000 * 60 * 60);
            if (remainingHours <= 0)
                overdue += 1;
            else if (remainingHours <= 4)
                atRisk += 1;
        }
        if (m.status === "completed" && m.request_at && m.sla_deadline_at && m.receipt_at) {
            completed += 1;
            const receipt = new Date(m.receipt_at).getTime();
            const request = new Date(m.request_at).getTime();
            const deadline = new Date(m.sla_deadline_at).getTime();
            if (receipt <= deadline)
                hits += 1;
            const hours = (receipt - request) / (1000 * 60 * 60);
            if (Number.isFinite(hours))
                cycleTimes.push(hours);
        }
    });
    const slaHitRate = completed > 0 ? Math.round((hits / completed) * 100) : 100;
    const avgCycleRounded = cycleTimes.length > 0 ? `${(cycleTimes.reduce((a, b) => a + b, 0) / cycleTimes.length).toFixed(1)}h` : "--";
    return {
        activeAssets,
        openMovements,
        atRisk,
        overdue,
        slaHitRate,
        avgCycleTime: avgCycleRounded,
    };
}
function upcomingMaintenance(assets) {
    const now = Date.now();
    const cutoff = now + 14 * 24 * 60 * 60 * 1000;
    return assets
        .filter((a) => a.next_maintenance_date)
        .filter((a) => {
        const d = new Date(a.next_maintenance_date).getTime();
        return d >= now && d <= cutoff;
    })
        .sort((a, b) => new Date(a.next_maintenance_date).getTime() - new Date(b.next_maintenance_date).getTime())
        .slice(0, 10);
}
function formatDate(value) {
    if (!value)
        return "";
    return new Date(value).toLocaleDateString();
}
