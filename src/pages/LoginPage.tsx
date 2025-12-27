import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useSessionStore } from "../stores/session";

export function LoginPage() {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("admin123!");
  const navigate = useNavigate();
  const { login, loading, error } = useSessionStore();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = await login(email, password);
    if (ok) navigate("/");
  }

  return (
    <div className="grid min-h-screen place-items-center px-4 text-slate-100">
      <div className="w-full max-w-md card-glass rounded-2xl border border-slate-700/60 bg-slate-900/60 p-6 shadow-2xl">
        <div
          className="hero-img mb-4 h-36"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=900&q=80')" }}
        >
          <div className="hero-content h-full flex flex-col justify-end p-3">
            <div className="text-xs uppercase tracking-[0.18em] text-amber-200">Factory Ops</div>
            <div className="text-lg font-semibold text-white">Secure Access</div>
          </div>
        </div>
        <h1 className="text-lg font-semibold text-white">Sign in</h1>
        <p className="text-sm text-slate-300">Local-only authentication (prototype)</p>
        <form className="mt-4 space-y-3" onSubmit={onSubmit}>
          <div>
            <label className="text-sm font-medium text-slate-200">Email</label>
            <Input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-slate-800/60 text-slate-50"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-200">Password</label>
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-slate-800/60 text-slate-50"
            />
          </div>
          {error ? <div className="text-sm text-rose-400">{error}</div> : null}
          <Button type="submit" className="w-full" variant="outline" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
          <p className="text-xs text-slate-400">Default admin: admin@example.com / admin123!</p>
        </form>
      </div>
    </div>
  );
}
