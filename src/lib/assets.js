import { getDatabase } from "./sqlite";
export function generateAssetUid() {
    const now = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `AST-${now}-${rand}`;
}
function mapRow(row) {
    return {
        id: Number(row.id),
        asset_uid: String(row.asset_uid),
        name: String(row.name),
        category: row.category,
        status: row.status,
        location: String(row.location),
        criticality: row.criticality,
        owner_department: row.owner_department ?? null,
        make: row.make ?? null,
        model: row.model ?? null,
        serial_number: row.serial_number ?? null,
        purchase_date: row.purchase_date ?? null,
        warranty_expiry: row.warranty_expiry ?? null,
        last_maintenance_date: row.last_maintenance_date ?? null,
        next_maintenance_date: row.next_maintenance_date ?? null,
        assigned_to: row.assigned_to ? Number(row.assigned_to) : null,
        specifications: row.specifications ?? null,
        notes: row.notes ?? null,
        created_by: row.created_by ? Number(row.created_by) : null,
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
    };
}
export async function listAssets() {
    const db = await getDatabase();
    const stmt = db.prepare("select * from assets order by updated_at desc");
    const assets = [];
    while (stmt.step()) {
        const row = stmt.getAsObject();
        assets.push(mapRow(row));
    }
    stmt.free();
    return assets;
}
export async function createAsset(input) {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const uid = generateAssetUid();
    db.run(`insert into assets (
      asset_uid, name, category, status, location, criticality,
      owner_department, make, model, serial_number,
      purchase_date, warranty_expiry,
      $last_maintenance_date, $next_maintenance_date,
      assigned_to, specifications, notes,
      created_by, created_at, updated_at
    ) values (
      $uid, $name, $category, $status, $location, $criticality,
      $owner_department, $make, $model, $serial_number,
      $purchase_date, $warranty_expiry,
      $last_maintenance_date, $next_maintenance_date,
      $assigned_to, $specifications, $notes,
      $created_by, $created_at, $updated_at
    );`, {
        $uid: uid,
        $name: input.name,
        $category: input.category,
        $status: input.status,
        $location: input.location,
        $criticality: input.criticality,
        $owner_department: input.owner_department ?? null,
        $make: input.make ?? null,
        $model: input.model ?? null,
        $serial_number: input.serial_number ?? null,
        $purchase_date: input.purchase_date ?? null,
        $warranty_expiry: input.warranty_expiry ?? null,
        $last_maintenance_date: input.last_maintenance_date ?? null,
        $next_maintenance_date: input.next_maintenance_date ?? null,
        $assigned_to: input.assigned_to ?? null,
        $specifications: input.specifications ?? null,
        $notes: input.notes ?? null,
        $created_by: input.created_by ?? null,
        $created_at: now,
        $updated_at: now,
    });
    const stmt = db.prepare("select * from assets where asset_uid = $uid limit 1");
    stmt.bind({ $uid: uid });
    stmt.step();
    const asset = mapRow(stmt.getAsObject());
    stmt.free();
    return asset;
}
export async function updateAsset(id, input) {
    const db = await getDatabase();
    const now = new Date().toISOString();
    db.run(`update assets set
      name = coalesce($name, name),
      category = coalesce($category, category),
      status = coalesce($status, status),
      location = coalesce($location, location),
      criticality = coalesce($criticality, criticality),
      owner_department = coalesce($owner_department, owner_department),
      make = coalesce($make, make),
      model = coalesce($model, model),
      serial_number = coalesce($serial_number, serial_number),
      purchase_date = coalesce($purchase_date, purchase_date),
      warranty_expiry = coalesce($warranty_expiry, warranty_expiry),
      last_maintenance_date = coalesce($last_maintenance_date, last_maintenance_date),
      next_maintenance_date = coalesce($next_maintenance_date, next_maintenance_date),
      assigned_to = coalesce($assigned_to, assigned_to),
      specifications = coalesce($specifications, specifications),
      notes = coalesce($notes, notes),
      updated_at = $updated_at
    where id = $id;
    `, {
        $id: id,
        $name: input.name ?? null,
        $category: input.category ?? null,
        $status: input.status ?? null,
        $location: input.location ?? null,
        $criticality: input.criticality ?? null,
        $owner_department: input.owner_department ?? null,
        $make: input.make ?? null,
        $model: input.model ?? null,
        $serial_number: input.serial_number ?? null,
        $purchase_date: input.purchase_date ?? null,
        $warranty_expiry: input.warranty_expiry ?? null,
        $last_maintenance_date: input.last_maintenance_date ?? null,
        $next_maintenance_date: input.next_maintenance_date ?? null,
        $assigned_to: input.assigned_to ?? null,
        $specifications: input.specifications ?? null,
        $notes: input.notes ?? null,
        $updated_at: now,
    });
    const stmt = db.prepare("select * from assets where id = $id limit 1");
    stmt.bind({ $id: id });
    stmt.step();
    const asset = mapRow(stmt.getAsObject());
    stmt.free();
    return asset;
}
export async function deleteAsset(id) {
    const db = await getDatabase();
    db.run("delete from assets where id = $id", { $id: id });
}
