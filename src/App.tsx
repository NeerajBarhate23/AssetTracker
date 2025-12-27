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

function RequireAuth({ children }: { children: JSX.Element }) {
  const user = useSessionStore((s) => s.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function RequireRole({ children, allowed }: { children: JSX.Element; allowed: Array<"admin" | "shop" | "operator"> }) {
  const user = useSessionStore((s) => s.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!allowed.includes(user.role)) return <Navigate to="/" replace />;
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
    return (
      <div className="grid min-h-screen place-items-center bg-slate-25">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm text-slate-700 shadow-sm">
          Initializing local database…
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <RequireAuth>
            <AppShell>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/assets" element={<AssetsPage />} />
                <Route path="/movements" element={<MovementsPage />} />
                <Route
                  path="/users"
                  element={
                    <RequireRole allowed={["admin"]}>
                      <UsersPage />
                    </RequireRole>
                  }
                />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppShell>
          </RequireAuth>
        }
      />
    </Routes>
  );
}
