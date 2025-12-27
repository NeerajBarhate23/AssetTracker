import { getDatabase } from "./sqlite";
import { logActivity } from "./activities";
import { listAssets } from "./assets";
function mapRow(row) {
    return {
        id: Number(row.id),
        asset_id: Number(row.asset_id),
        from_location: row.from_location ?? null,
        to_location: row.to_location ?? null,
        requested_by: row.requested_by ? Number(row.requested_by) : null,
        request_reason: row.request_reason ?? null,
        request_at: row.request_at ?? null,
        approved_by: row.approved_by ? Number(row.approved_by) : null,
        approved_at: row.approved_at ?? null,
        status: row.status,
        dispatch_at: row.dispatch_at ?? null,
        receipt_at: row.receipt_at ?? null,
        sla_deadline_at: row.sla_deadline_at ?? null,
        rejection_reason: row.rejection_reason ?? null,
    };
}
export async function listMovements() {
    const db = await getDatabase();
    const stmt = db.prepare("select * from movements order by coalesce(request_at, '') desc, id desc");
    const items = [];
    while (stmt.step()) {
        const row = stmt.getAsObject();
        items.push(mapRow(row));
    }
    stmt.free();
    return items;
}
async function getDefaultSlaHours() {
    const db = await getDatabase();
    const stmt = db.prepare("select default_sla_hours from settings where id = 1 limit 1");
    stmt.step();
    const hours = stmt.getAsObject().default_sla_hours;
    stmt.free();
    return hours ?? 24;
}
export async function createMovement(input) {
    const db = await getDatabase();
    const now = new Date();
    const slaHours = input.sla_hours ?? (await getDefaultSlaHours());
    const deadline = new Date(now.getTime() + slaHours * 60 * 60 * 1000).toISOString();
    db.run(`insert into movements (
      asset_id, from_location, to_location, requested_by, request_reason, request_at,
      status, sla_deadline_at
    ) values (
      $asset_id, $from_location, $to_location, $requested_by, $request_reason, $request_at,
      'pending', $sla_deadline_at
    );`, {
        $asset_id: input.asset_id,
        $from_location: input.from_location ?? null,
        $to_location: input.to_location,
        $requested_by: input.requested_by ?? null,
        $request_reason: input.request_reason,
        $request_at: now.toISOString(),
        $sla_deadline_at: deadline,
    });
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
async function updateMovementStatus(id, status, fields, actorId) {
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
export async function approveMovement(id, approvedBy) {
    const now = new Date().toISOString();
    await updateMovementStatus(id, "approved", { approved_at: now, approved_by: approvedBy }, approvedBy);
}
export async function rejectMovement(id, approvedBy, reason) {
    const now = new Date().toISOString();
    await updateMovementStatus(id, "rejected", { approved_at: now, approved_by: approvedBy, rejection_reason: reason }, approvedBy);
}
export async function dispatchMovement(id, actorId) {
    const now = new Date().toISOString();
    await updateMovementStatus(id, "in_transit", { dispatch_at: now }, actorId);
}
export async function completeMovement(id, actorId) {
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
    const toLocation = row.to_location ?? null;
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
