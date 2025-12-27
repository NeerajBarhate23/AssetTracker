import { getDatabase } from "./sqlite";
import type { Activity } from "./types";

export async function logActivity(params: {
  userId: number | null;
  action: string;
  entityType: string;
  entityId: number | null;
  details?: Record<string, unknown> | null;
}): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  db.run(
    `insert into activities (user_id, action, entity_type, entity_id, details, created_at)
     values ($user_id, $action, $entity_type, $entity_id, $details, $created_at);`,
    {
      $user_id: params.userId ?? null,
      $action: params.action,
      $entity_type: params.entityType,
      $entity_id: params.entityId ?? null,
      $details: params.details ? JSON.stringify(params.details) : null,
      $created_at: now,
    },
  );
}

export async function listActivities(limit = 50): Promise<Activity[]> {
  const db = await getDatabase();
  const stmt = db.prepare(
    `select id, user_id, action, entity_type, entity_id, details, created_at
     from activities
     order by created_at desc
     limit $limit`);
  stmt.bind({ $limit: limit });
  const items: Activity[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    items.push({
      id: Number(row.id),
      user_id: row.user_id ? Number(row.user_id) : null,
      action: String(row.action),
      entity_type: String(row.entity_type),
      entity_id: row.entity_id ? Number(row.entity_id) : null,
      details: row.details as string | null,
      created_at: String(row.created_at),
    });
  }
  stmt.free();
  return items;
}
