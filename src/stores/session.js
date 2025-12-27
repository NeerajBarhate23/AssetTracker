import { create } from "zustand";
import { getDatabase } from "../lib/sqlite";
import { hashPassword } from "../lib/crypto";
export const useSessionStore = create((set) => ({
    user: null,
    loading: false,
    error: undefined,
    login: async (email, password) => {
        set({ loading: true, error: undefined });
        try {
            const db = await getDatabase();
            const stmt = db.prepare("select id, email, name, role, department, password_hash from users where email = $email limit 1");
            stmt.bind({ $email: email.toLowerCase() });
            if (!stmt.step()) {
                stmt.free();
                set({ loading: false, error: "User not found" });
                return false;
            }
            const row = stmt.getAsObject();
            stmt.free();
            const hash = await hashPassword(password);
            if (hash !== row.password_hash) {
                set({ loading: false, error: "Invalid credentials" });
                return false;
            }
            set({
                user: { id: row.id, email: row.email, name: row.name, role: row.role, department: row.department },
                loading: false,
                error: undefined,
            });
            return true;
        }
        catch (err) {
            console.error(err);
            set({ loading: false, error: "Login failed" });
            return false;
        }
    },
    logout: () => set({ user: null }),
}));
