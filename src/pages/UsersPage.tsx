import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import type { Role, User } from "../lib/types";
import { createUser, deleteUser, listUsers, updateUser } from "../lib/users";
import { useSessionStore } from "../stores/session";

interface FormState {
  email: string;
  name: string;
  role: Role;
  department: string;
  password: string;
}

const defaults: FormState = {
  email: "",
  name: "",
  role: "operator",
  department: "",
  password: "",
};

export function UsersPage() {
  const me = useSessionStore((s) => s.user);
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<FormState>(defaults);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = me?.role === "admin";

  useEffect(() => {
    if (!isAdmin) return;
    void refresh();
  }, [isAdmin]);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const rows = await listUsers();
      setUsers(rows);
    } catch (err) {
      console.error(err);
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email.trim() || !form.name.trim()) return;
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
      } else {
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
    } catch (err) {
      console.error(err);
      setError("Save failed. Ensure email is unique.");
    }
  }

  function startEdit(user: User) {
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

  async function handleDelete(id: number) {
    if (me?.id === id) {
      setError("You cannot delete your own account.");
      return;
    }
    if (!confirm("Delete this user?")) return;
    await deleteUser(id);
    await refresh();
  }

  const empty = useMemo(() => !loading && users.length === 0, [loading, users.length]);

  if (!isAdmin) {
    return (
      <div className="rounded-lg border border-amber-500/50 bg-amber-50/20 p-4 text-sm text-amber-100">
        Admin role required to manage users.
      </div>
    );
  }

  return (
    <div className="space-y-6 text-slate-100">
      <div>
        <h1 className="text-lg font-semibold text-white">User Management</h1>
        <p className="text-sm text-slate-200">Create, edit, or remove users and set roles.</p>
      </div>

      <section className="card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-white">{editingId ? "Edit user" : "Add user"}</div>
            <div className="text-xs text-slate-300">Roles: admin, shop, operator</div>
          </div>
          {editingId ? (
            <Button size="sm" variant="ghost" onClick={cancelEdit}>
              Cancel edit
            </Button>
          ) : null}
        </div>
        <form className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm font-medium text-slate-100">Email</label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="bg-slate-800/60 text-slate-50"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Name</label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="bg-slate-800/60 text-slate-50" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Role</label>
            <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className="bg-slate-800/60 text-slate-50">
              <option value="admin">Admin</option>
              <option value="shop">Shop</option>
              <option value="operator">Operator</option>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Department</label>
            <Input
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              placeholder="Optional"
              className="bg-slate-800/60 text-slate-50"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Password {editingId ? "(leave blank to keep)" : ""}</label>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={editingId ? "Leave blank to keep current" : "Set password"}
              className="bg-slate-800/60 text-slate-50"
              required={!editingId}
            />
          </div>
          <div className="md:col-span-2 lg:col-span-3 flex justify-end">
            <Button type="submit" variant="outline">
              {editingId ? "Save changes" : "Create user"}
            </Button>
          </div>
        </form>
        {error ? <div className="mt-3 text-sm text-rose-300">{error}</div> : null}
      </section>

      <section className="card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 shadow-xl">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="text-sm font-semibold text-slate-100">Users</div>
          <div className="text-xs text-slate-400">{users.length} total</div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-800/60 text-left text-slate-200">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Email</th>
                <th className="px-4 py-2 font-medium">Role</th>
                <th className="px-4 py-2 font-medium">Department</th>
                <th className="px-4 py-2 font-medium">Created</th>
                <th className="px-4 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(3)].map((_, idx) => (
                  <tr key={`skeleton-${idx}`} className="border-t border-slate-800/70 animate-pulse">
                    <td className="px-4 py-3"><div className="h-3 w-28 rounded bg-slate-100" /></td>
                    <td className="px-4 py-3"><div className="h-3 w-44 rounded bg-slate-100" /></td>
                    <td className="px-4 py-3"><div className="h-3 w-16 rounded bg-slate-100" /></td>
                    <td className="px-4 py-3"><div className="h-3 w-20 rounded bg-slate-100" /></td>
                    <td className="px-4 py-3"><div className="h-3 w-24 rounded bg-slate-100" /></td>
                    <td className="px-4 py-3"><div className="h-8 w-20 rounded bg-slate-100" /></td>
                  </tr>
                ))
              ) : empty ? (
                <tr>
                  <td className="px-4 py-6 text-center text-sm text-slate-400" colSpan={6}>
                    No users yet.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="border-t border-slate-800/70">
                    <td className="px-4 py-2 text-slate-50 font-medium">{u.name}</td>
                    <td className="px-4 py-2 text-slate-200">{u.email}</td>
                    <td className="px-4 py-2 text-slate-200 capitalize">{u.role}</td>
                    <td className="px-4 py-2 text-slate-200">{u.department ?? "—"}</td>
                    <td className="px-4 py-2 text-xs text-slate-400">{new Date(u.created_at).toLocaleString()}</td>
                    <td className="px-4 py-2 space-x-2 text-xs">
                      <Button size="sm" variant="outline" onClick={() => startEdit(u)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => void handleDelete(u.id)} disabled={me?.id === u.id}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
