import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useSessionStore } from "../stores/session";
export function LoginPage() {
    const [email, setEmail] = useState("admin@example.com");
    const [password, setPassword] = useState("admin123!");
    const navigate = useNavigate();
    const { login, loading, error } = useSessionStore();
    async function onSubmit(e) {
        e.preventDefault();
        const ok = await login(email, password);
        if (ok)
            navigate("/");
    }
    return (_jsx("div", { className: "grid min-h-screen place-items-center px-4 text-slate-100", children: _jsxs("div", { className: "w-full max-w-md card-glass rounded-2xl border border-slate-700/60 bg-slate-900/60 p-6 shadow-2xl", children: [_jsx("div", { className: "hero-img mb-4 h-36", style: { backgroundImage: "url('https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=900&q=80')" }, children: _jsxs("div", { className: "hero-content h-full flex flex-col justify-end p-3", children: [_jsx("div", { className: "text-xs uppercase tracking-[0.18em] text-amber-200", children: "Factory Ops" }), _jsx("div", { className: "text-lg font-semibold text-white", children: "Secure Access" })] }) }), _jsx("h1", { className: "text-lg font-semibold text-white", children: "Sign in" }), _jsx("p", { className: "text-sm text-slate-300", children: "Local-only authentication (prototype)" }), _jsxs("form", { className: "mt-4 space-y-3", onSubmit: onSubmit, children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-200", children: "Email" }), _jsx(Input, { type: "email", autoComplete: "username", value: email, onChange: (e) => setEmail(e.target.value), required: true, className: "bg-slate-800/60 text-slate-50" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-200", children: "Password" }), _jsx(Input, { type: "password", autoComplete: "current-password", value: password, onChange: (e) => setPassword(e.target.value), required: true, className: "bg-slate-800/60 text-slate-50" })] }), error ? _jsx("div", { className: "text-sm text-rose-400", children: error }) : null, _jsx(Button, { type: "submit", className: "w-full", variant: "outline", disabled: loading, children: loading ? "Signing in…" : "Sign in" }), _jsx("p", { className: "text-xs text-slate-400", children: "Default admin: admin@example.com / admin123!" })] })] }) }));
}
