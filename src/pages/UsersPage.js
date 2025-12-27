import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { createUser, deleteUser, listUsers, updateUser } from "../lib/users";
import { useSessionStore } from "../stores/session";
const defaults = {
    email: "",
    name: "",
    role: "operator",
    department: "",
    password: "",
};
export function UsersPage() {
    const me = useSessionStore((s) => s.user);
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(defaults);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const isAdmin = me?.role === "admin";
    useEffect(() => {
        if (!isAdmin)
            return;
        void refresh();
    }, [isAdmin]);
    async function refresh() {
        setLoading(true);
        setError(null);
        try {
            const rows = await listUsers();
            setUsers(rows);
        }
        catch (err) {
            console.error(err);
            setError("Failed to load users");
        }
        finally {
            setLoading(false);
        }
    }
    async function handleSubmit(e) {
        e.preventDefault();
        if (!form.email.trim() || !form.name.trim())
            return;
        setError(null);
        try {
            if (editingId) {
                await updateUser(editingId, {
                    email: form.email.trim(),
                    name: form.name.trim(),
                    role: form.role,
                    department: form.department.trim() || null,
                    password: form.password.trim() ? form.password : undefined,
                });
            }
            else {
                if (!form.password.trim()) {
                    setError("Password required for new user");
                    return;
                }
                await createUser({
                    email: form.email.trim(),
                    name: form.name.trim(),
                    role: form.role,
                    department: form.department.trim() || null,
                    password: form.password,
                });
            }
            setForm(defaults);
            setEditingId(null);
            await refresh();
        }
        catch (err) {
            console.error(err);
            setError("Save failed. Ensure email is unique.");
        }
    }
    function startEdit(user) {
        setEditingId(user.id);
        setForm({
            email: user.email,
            name: user.name,
            role: user.role,
            department: user.department ?? "",
            password: "",
        });
    }
    function cancelEdit() {
        setEditingId(null);
        setForm(defaults);
    }
    async function handleDelete(id) {
        if (me?.id === id) {
            setError("You cannot delete your own account.");
            return;
        }
        if (!confirm("Delete this user?"))
            return;
        await deleteUser(id);
        await refresh();
    }
    const empty = useMemo(() => !loading && users.length === 0, [loading, users.length]);
    if (!isAdmin) {
        return (_jsx("div", { className: "rounded-lg border border-amber-500/50 bg-amber-50/20 p-4 text-sm text-amber-100", children: "Admin role required to manage users." }));
    }
    return (_jsxs("div", { className: "space-y-6 text-slate-100", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-lg font-semibold text-white", children: "User Management" }), _jsx("p", { className: "text-sm text-slate-200", children: "Create, edit, or remove users and set roles." })] }), _jsxs("section", { className: "card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("div", { className: "text-sm font-semibold text-white", children: editingId ? "Edit user" : "Add user" }), _jsx("div", { className: "text-xs text-slate-300", children: "Roles: admin, shop, operator" })] }), editingId ? (_jsx(Button, { size: "sm", variant: "ghost", onClick: cancelEdit, children: "Cancel edit" })) : null] }), _jsxs("form", { className: "mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3", onSubmit: handleSubmit, children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Email" }), _jsx(Input, { type: "email", value: form.email, onChange: (e) => setForm({ ...form, email: e.target.value }), required: true, className: "bg-slate-800/60 text-slate-50" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Name" }), _jsx(Input, { value: form.name, onChange: (e) => setForm({ ...form, name: e.target.value }), required: true, className: "bg-slate-800/60 text-slate-50" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Role" }), _jsxs(Select, { value: form.role, onChange: (e) => setForm({ ...form, role: e.target.value }), className: "bg-slate-800/60 text-slate-50", children: [_jsx("option", { value: "admin", children: "Admin" }), _jsx("option", { value: "shop", children: "Shop" }), _jsx("option", { value: "operator", children: "Operator" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Department" }), _jsx(Input, { value: form.department, onChange: (e) => setForm({ ...form, department: e.target.value }), placeholder: "Optional", className: "bg-slate-800/60 text-slate-50" })] }), _jsxs("div", { children: [_jsxs("label", { className: "text-sm font-medium text-slate-100", children: ["Password ", editingId ? "(leave blank to keep)" : ""] }), _jsx(Input, { type: "password", value: form.password, onChange: (e) => setForm({ ...form, password: e.target.value }), placeholder: editingId ? "Leave blank to keep current" : "Set password", className: "bg-slate-800/60 text-slate-50", required: !editingId })] }), _jsx("div", { className: "md:col-span-2 lg:col-span-3 flex justify-end", children: _jsx(Button, { type: "submit", variant: "outline", children: editingId ? "Save changes" : "Create user" }) })] }), error ? _jsx("div", { className: "mt-3 text-sm text-rose-300", children: error }) : null] }), _jsxs("section", { className: "card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 shadow-xl", children: [_jsxs("div", { className: "flex items-center justify-between px-4 py-3", children: [_jsx("div", { className: "text-sm font-semibold text-slate-100", children: "Users" }), _jsxs("div", { className: "text-xs text-slate-400", children: [users.length, " total"] })] }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full text-sm", children: [_jsx("thead", { className: "bg-slate-800/60 text-left text-slate-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2 font-medium", children: "Name" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Email" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Role" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Department" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Created" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Actions" })] }) }), _jsx("tbody", { children: loading ? ([...Array(3)].map((_, idx) => (_jsxs("tr", { className: "border-t border-slate-800/70 animate-pulse", children: [_jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-3 w-28 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-3 w-44 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-3 w-16 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-3 w-20 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-3 w-24 rounded bg-slate-100" }) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "h-8 w-20 rounded bg-slate-100" }) })] }, `skeleton-${idx}`)))) : empty ? (_jsx("tr", { children: _jsx("td", { className: "px-4 py-6 text-center text-sm text-slate-400", colSpan: 6, children: "No users yet." }) })) : (users.map((u) => (_jsxs("tr", { className: "border-t border-slate-800/70", children: [_jsx("td", { className: "px-4 py-2 text-slate-50 font-medium", children: u.name }), _jsx("td", { className: "px-4 py-2 text-slate-200", children: u.email }), _jsx("td", { className: "px-4 py-2 text-slate-200 capitalize", children: u.role }), _jsx("td", { className: "px-4 py-2 text-slate-200", children: u.department ?? "—" }), _jsx("td", { className: "px-4 py-2 text-xs text-slate-400", children: new Date(u.created_at).toLocaleString() }), _jsxs("td", { className: "px-4 py-2 space-x-2 text-xs", children: [_jsx(Button, { size: "sm", variant: "outline", onClick: () => startEdit(u), children: "Edit" }), _jsx(Button, { size: "sm", variant: "ghost", onClick: () => void handleDelete(u.id), disabled: me?.id === u.id, children: "Delete" })] })] }, u.id)))) })] }) })] })] }));
}
