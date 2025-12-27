import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
export function AppShell({ children }) {
    return (_jsxs("div", { className: "flex h-screen text-slate-100 app-shell-bg", children: [_jsx(Sidebar, {}), _jsxs("div", { className: "flex flex-1 flex-col", children: [_jsx(Topbar, {}), _jsx("main", { className: "flex-1 overflow-y-auto p-6", children: children })] })] }));
}
