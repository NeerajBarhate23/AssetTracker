import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { DashboardPage } from "./pages/DashboardPage";
import { AssetsPage } from "./pages/AssetsPage";
import { MovementsPage } from "./pages/MovementsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { LoginPage } from "./pages/LoginPage";
import { UsersPage } from "./pages/UsersPage";
import { useSessionStore } from "./stores/session";
import { getDatabase } from "./lib/sqlite";
function RequireAuth({ children }) {
    const user = useSessionStore((s) => s.user);
    const location = useLocation();
    if (!user)
        return _jsx(Navigate, { to: "/login", state: { from: location }, replace: true });
    return children;
}
function RequireRole({ children, allowed }) {
    const user = useSessionStore((s) => s.user);
    const location = useLocation();
    if (!user)
        return _jsx(Navigate, { to: "/login", state: { from: location }, replace: true });
    if (!allowed.includes(user.role))
        return _jsx(Navigate, { to: "/", replace: true });
    return children;
}
export default function App() {
    const [dbReady, setDbReady] = useState(false);
    useEffect(() => {
        void (async () => {
            await getDatabase();
            setDbReady(true);
        })();
    }, []);
    if (!dbReady) {
        return (_jsx("div", { className: "grid min-h-screen place-items-center bg-slate-25", children: _jsx("div", { className: "rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm text-slate-700 shadow-sm", children: "Initializing local database\u2026" }) }));
    }
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsx(Route, { path: "/*", element: _jsx(RequireAuth, { children: _jsx(AppShell, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(DashboardPage, {}) }), _jsx(Route, { path: "/assets", element: _jsx(AssetsPage, {}) }), _jsx(Route, { path: "/movements", element: _jsx(MovementsPage, {}) }), _jsx(Route, { path: "/users", element: _jsx(RequireRole, { allowed: ["admin"], children: _jsx(UsersPage, {}) }) }), _jsx(Route, { path: "/settings", element: _jsx(SettingsPage, {}) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }) }) }) })] }));
}
