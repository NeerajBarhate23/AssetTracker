import { getDatabase } from "./sqlite";
import { hashPassword } from "./crypto";
import type { Role, User } from "./types";

export interface CreateUserInput {
  email: string;
  name: string;
  role: Role;
  department?: string | null;
  password: string;
}

export interface UpdateUserInput {
  email?: string;
  name?: string;
  role?: Role;
  department?: string | null;
  password?: string;
}

function mapRow(row: Record<string, unknown>): User {
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role as Role,
    department: (row.department as string) ?? null,
    password_hash: String(row.password_hash),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function listUsers(): Promise<User[]> {
  const db = await getDatabase();
  const stmt = db.prepare("select * from users order by created_at asc");
  const users: User[] = [];
  while (stmt.step()) {
    users.push(mapRow(stmt.getAsObject()));
  }
  stmt.free();
  return users;
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const passwordHash = await hashPassword(input.password);
  db.run(
    `insert into users (email, password_hash, name, role, department, created_at, updated_at)
     values ($email, $hash, $name, $role, $dept, $created, $updated);`,
    {
      $email: input.email.toLowerCase(),
      $hash: passwordHash,
      $name: input.name,
      $role: input.role,
      $dept: input.department ?? null,
      $created: now,
      $updated: now,
    },
  );
  const stmt = db.prepare("select * from users where rowid = last_insert_rowid() limit 1");
  stmt.step();
  const user = mapRow(stmt.getAsObject());
  stmt.free();
  return user;
}

export async function updateUser(id: number, input: UpdateUserInput): Promise<User> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const updates: Record<string, unknown> = { updated_at: now };
  if (input.email !== undefined) updates.email = input.email.toLowerCase();
  if (input.name !== undefined) updates.name = input.name;
  if (input.role !== undefined) updates.role = input.role;
  if (input.department !== undefined) updates.department = input.department;
  if (input.password !== undefined) {
    const passwordHash = await hashPassword(input.password);
    updates.password_hash = passwordHash;
  }

  const setClauses = Object.keys(updates)
    .map((key) => `${key} = $${key}`)
    .join(", ");

  db.run(`update users set ${setClauses} where id = $id`, {
    $id: id,
    ...Object.fromEntries(Object.entries(updates).map(([k, v]) => [`$${k}`, v ?? null])),
  });

  const stmt = db.prepare("select * from users where id = $id limit 1");
  stmt.bind({ $id: id });
  stmt.step();
  const user = mapRow(stmt.getAsObject());
  stmt.free();
  return user;
}

export async function deleteUser(id: number): Promise<void> {
  const db = await getDatabase();
  db.run("delete from users where id = $id", { $id: id });
}
