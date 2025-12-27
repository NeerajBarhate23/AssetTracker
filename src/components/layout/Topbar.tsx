import { useSessionStore } from "../../stores/session";
import { Button } from "../ui/button";

export function Topbar() {
  const { user, logout } = useSessionStore();
  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
      <div className="text-sm font-semibold text-slate-800">Factory Asset Tracker</div>
      <div className="flex items-center gap-3 text-sm text-slate-700">
        {user ? (
          <>
            <div className="text-right">
              <div className="font-semibold text-slate-900">{user.name}</div>
              <div className="text-xs text-slate-500">{user.role}</div>
            </div>
            <Button variant="ghost" size="sm" onClick={logout}>
              Logout
            </Button>
          </>
        ) : null}
      </div>
    </header>
  );
}
