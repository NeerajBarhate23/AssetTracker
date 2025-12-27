import initSqlJs from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import { loadPersistedDb, persistDb } from "./idb";
import { MIGRATIONS } from "./migrations";
import { hashPassword } from "./crypto";

type SqlDatabase = any;

let dbPromise: Promise<SqlDatabase> | null = null;
let autosaveHandle: number | undefined;
let unloadHookAttached = false;

async function applyMigrations(db: SqlDatabase) {
  const result = db.exec("pragma user_version;");
  const currentVersion = result?.[0]?.values?.[0]?.[0] ?? 0;

  for (const migration of MIGRATIONS) {
    if (migration.version > currentVersion) {
      db.exec(migration.up);
      db.exec(`pragma user_version = ${migration.version};`);
    }
  }
}

async function seedAdmin(db: SqlDatabase) {
  const countResult = db.exec("select count(*) from users;");
  const userCount = countResult?.[0]?.values?.[0]?.[0] ?? 0;
  if (userCount > 0) return;

  const now = new Date().toISOString();
  const passwordHash = await hashPassword("admin123!");
  db.run(
    `insert into users (email, password_hash, name, role, department, created_at, updated_at)
     values ($email, $hash, $name, $role, $dept, $created, $updated);`,
    {
      $email: "admin@example.com",
      $hash: passwordHash,
      $name: "Admin",
      $role: "admin",
      $dept: "Operations",
      $created: now,
      $updated: now,
    },
  );
}

function startAutosave(db: SqlDatabase) {
  if (typeof window === "undefined") return;
  if (autosaveHandle) window.clearInterval(autosaveHandle);

  const save = () => {
    const bytes = db.export();
    void persistDb(bytes);
  };

  autosaveHandle = window.setInterval(save, 5000);

  if (!unloadHookAttached) {
    window.addEventListener("beforeunload", save);
    unloadHookAttached = true;
  }
}

async function createDb(): Promise<SqlDatabase> {
  const SQL = await initSqlJs({ locateFile: () => wasmUrl });
  const persisted = await loadPersistedDb();
  const db = persisted ? new SQL.Database(persisted) : new SQL.Database();
  await applyMigrations(db);
  await seedAdmin(db);
  startAutosave(db);
  return db;
}

export async function getDatabase(): Promise<SqlDatabase> {
  if (!dbPromise) {
    dbPromise = createDb();
  }
  return dbPromise;
}

export async function exportDatabase(): Promise<Uint8Array> {
  const db = await getDatabase();
  return db.export();
}

export async function importDatabase(bytes: Uint8Array): Promise<void> {
  const SQL = await initSqlJs({ locateFile: () => wasmUrl });
  const db = new SQL.Database(bytes);
  await applyMigrations(db);
  dbPromise = Promise.resolve(db);
  startAutosave(db);
  await persistDb(db.export());
}
