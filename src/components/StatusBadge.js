import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "../lib/utils";
export function Pill({ label, tone }) {
    const styles = {
        primary: "bg-sky-100 text-sky-800 border-sky-200",
        success: "bg-emerald-100 text-emerald-800 border-emerald-200",
        warning: "bg-amber-100 text-amber-900 border-amber-200",
        danger: "bg-rose-100 text-rose-800 border-rose-200",
        muted: "bg-slate-100 text-slate-700 border-slate-200",
    };
    return (_jsx("span", { className: cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium", styles[tone]), children: label }));
}
export function categoryPill(category) {
    const map = {
        "tool-room-spm": ["Tool Room SPM", "primary"],
        cnc: ["CNC", "primary"],
        workstation: ["Workstation", "muted"],
        "material-handling": ["Material Handling", "warning"],
    };
    const [label, tone] = map[category];
    return _jsx(Pill, { label: label, tone: tone });
}
export function statusPill(status) {
    const map = {
        active: ["Active", "success"],
        maintenance: ["Maintenance", "warning"],
        inactive: ["Inactive", "muted"],
        retired: ["Retired", "danger"],
    };
    const [label, tone] = map[status];
    return _jsx(Pill, { label: label, tone: tone });
}
export function criticalityPill(level) {
    const map = {
        high: ["High", "danger"],
        medium: ["Medium", "warning"],
        low: ["Low", "muted"],
    };
    const [label, tone] = map[level];
    return _jsx(Pill, { label: label, tone: tone });
}
export function movementStatusPill(status) {
    const map = {
        pending: ["Pending", "warning"],
        approved: ["Approved", "primary"],
        in_transit: ["In Transit", "primary"],
        completed: ["Completed", "success"],
        rejected: ["Rejected", "danger"],
    };
    const [label, tone] = map[status];
    return _jsx(Pill, { label: label, tone: tone });
}
