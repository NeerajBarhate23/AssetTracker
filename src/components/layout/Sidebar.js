import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink } from "react-router-dom";
import { cn } from "../../lib/utils";
import { LayoutDashboard, Boxes, ArrowLeftRight, Settings, Users } from "lucide-react";
import { useSessionStore } from "../../stores/session";
const links = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/assets", label: "Assets", icon: Boxes },
    { to: "/movements", label: "Movements", icon: ArrowLeftRight },
    { to: "/users", label: "Users", icon: Users },
    { to: "/settings", label: "Settings", icon: Settings },
];
export function Sidebar() {
    const user = useSessionStore((s) => s.user);
    return (_jsxs("aside", { className: "flex h-full w-64 flex-col border-r border-slate-200 bg-white text-slate-900 shadow-sm", children: [_jsxs("div", { className: "flex items-center gap-2 px-4 py-4", children: [_jsx("div", { className: "h-10 w-10 rounded-lg bg-primary-600 text-white grid place-items-center font-semibold", children: "FA" }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-slate-900", children: "Factory Asset" }), _jsx("p", { className: "text-xs text-slate-500", children: "Prototype 1" })] })] }), _jsx("nav", { className: "mt-2 flex-1 space-y-1 px-2", children: links
                    .filter((link) => (link.to === "/users" ? user?.role === "admin" : true))
                    .map(({ to, label, icon: Icon }) => (_jsxs(NavLink, { to: to, className: ({ isActive }) => cn("flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100", isActive && "bg-primary-50 text-primary-700"), children: [_jsx(Icon, { className: "h-4 w-4" }), label] }, to))) })] }));
}
