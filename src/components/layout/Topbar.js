import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useSessionStore } from "../../stores/session";
import { Button } from "../ui/button";
export function Topbar() {
    const { user, logout } = useSessionStore();
    return (_jsxs("header", { className: "flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4", children: [_jsx("div", { className: "text-sm font-semibold text-slate-800", children: "Factory Asset Tracker" }), _jsx("div", { className: "flex items-center gap-3 text-sm text-slate-700", children: user ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "text-right", children: [_jsx("div", { className: "font-semibold text-slate-900", children: user.name }), _jsx("div", { className: "text-xs text-slate-500", children: user.role })] }), _jsx(Button, { variant: "ghost", size: "sm", onClick: logout, children: "Logout" })] })) : null })] }));
}
