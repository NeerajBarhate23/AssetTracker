import { getDatabase } from "./sqlite";
import { logActivity } from "./activities";
import type { Movement, MovementStatus } from "./types";
import { listAssets } from "./assets";

export interface MovementInput {
  asset_id: number;
  to_location: string;
  request_reason: string;
  requested_by: number | null;
  from_location: string | null;
  sla_hours?: number;
}

function mapRow(row: Record<string, unknown>): Movement {
  return {
    id: Number(row.id),
    asset_id: Number(row.asset_id),
    from_location: (row.from_location as string) ?? null,
    to_location: (row.to_location as string) ?? null,
    requested_by: row.requested_by ? Number(row.requested_by) : null,
    request_reason: (row.request_reason as string) ?? null,
    request_at: (row.request_at as string) ?? null,
    approved_by: row.approved_by ? Number(row.approved_by) : null,
    approved_at: (row.approved_at as string) ?? null,
    status: row.status as MovementStatus,
    dispatch_at: (row.dispatch_at as string) ?? null,
    receipt_at: (row.receipt_at as string) ?? null,
    sla_deadline_at: (row.sla_deadline_at as string) ?? null,
    rejection_reason: (row.rejection_reason as string) ?? null,
  };
}

export async function listMovements(): Promise<Movement[]> {
  const db = await getDatabase();
  const stmt = db.prepare("select * from movements order by coalesce(request_at, '') desc, id desc");
  const items: Movement[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    items.push(mapRow(row));
  }
  stmt.free();
  return items;
}

async function getDefaultSlaHours(): Promise<number> {
  const db = await getDatabase();
  const stmt = db.prepare("select default_sla_hours from settings where id = 1 limit 1");
  stmt.step();
  const hours = stmt.getAsObject().default_sla_hours as number | null;
  stmt.free();
  return hours ?? 24;
}

export async function createMovement(input: MovementInput): Promise<Movement> {
  const db = await getDatabase();
  const now = new Date();
  const slaHours = input.sla_hours ?? (await getDefaultSlaHours());
  const deadline = new Date(now.getTime() + slaHours * 60 * 60 * 1000).toISOString();
  db.run(
    `insert into movements (
      asset_id, from_location, to_location, requested_by, request_reason, request_at,
      status, sla_deadline_at
    ) values (
      $asset_id, $from_location, $to_location, $requested_by, $request_reason, $request_at,
      'pending', $sla_deadline_at
    );`,
    {
      $asset_id: input.asset_id,
      $from_location: input.from_location ?? null,
      $to_location: input.to_location,
      $requested_by: input.requested_by ?? null,
      $request_reason: input.request_reason,
      $request_at: now.toISOString(),
      $sla_deadline_at: deadline,
    },
  );
  const stmt = db.prepare("select * from movements where rowid = last_insert_rowid() limit 1");
  stmt.step();
  const movement = mapRow(stmt.getAsObject());
  stmt.free();
  await logActivity({
    userId: input.requested_by ?? null,
    action: "movement_requested",
    entityType: "movement",
    entityId: movement.id,
    details: { asset_id: input.asset_id, to_location: input.to_location },
  });
  return movement;
}

async function updateMovementStatus(
  id: number,
  status: MovementStatus,
  fields: Record<string, unknown>,
  actorId: number | null,
) {
  const db = await getDatabase();
  const sets = Object.keys(fields)
    .map((key) => `${key} = $${key}`)
    .concat("status = $status")
    .join(", ");
  db.run(`update movements set ${sets} where id = $id`, {
    $id: id,
    $status: status,
    ...Object.fromEntries(Object.entries(fields).map(([k, v]) => [`$${k}`, v ?? null])),
  });
  await logActivity({
    userId: actorId ?? null,
    action: `movement_${status}`,
    entityType: "movement",
    entityId: id,
    details: fields,
  });
}

export async function approveMovement(id: number, approvedBy: number | null) {
  const now = new Date().toISOString();
  await updateMovementStatus(id, "approved", { approved_at: now, approved_by: approvedBy }, approvedBy);
}

export async function rejectMovement(id: number, approvedBy: number | null, reason: string) {
  const now = new Date().toISOString();
  await updateMovementStatus(
    id,
    "rejected",
    { approved_at: now, approved_by: approvedBy, rejection_reason: reason },
    approvedBy,
  );
}

export async function dispatchMovement(id: number, actorId: number | null) {
  const now = new Date().toISOString();
  await updateMovementStatus(id, "in_transit", { dispatch_at: now }, actorId);
}

export async function completeMovement(id: number, actorId: number | null) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  // Fetch movement for location update
  const stmt = db.prepare("select asset_id, to_location from movements where id = $id limit 1");
  stmt.bind({ $id: id });
  if (!stmt.step()) {
    stmt.free();
    return;
  }
  const row = stmt.getAsObject();
  stmt.free();
  const toLocation = (row.to_location as string) ?? null;

  await updateMovementStatus(id, "completed", { receipt_at: now }, actorId);

  if (toLocation) {
    db.run("update assets set location = $loc, updated_at = $now where id = $asset_id", {
      $loc: toLocation,
      $now: now,
      $asset_id: Number(row.asset_id),
    });
  }
}

export async function getAssetOptions() {
  const assets = await listAssets();
  return assets.map((a) => ({ id: a.id, name: a.name, uid: a.asset_uid, location: a.location }));
}
