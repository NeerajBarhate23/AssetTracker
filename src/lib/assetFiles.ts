import { getDatabase } from "./sqlite";
import type { AssetFile } from "./types";

export interface AssetFileInput {
  filename: string;
  file_data_base64: string;
  file_size: number;
  mime_type: string;
  uploaded_by: number | null;
}

function mapRow(row: Record<string, unknown>): AssetFile {
  return {
    id: Number(row.id),
    asset_id: Number(row.asset_id),
    filename: String(row.filename),
    file_data_base64: String(row.file_data_base64),
    file_size: Number(row.file_size),
    mime_type: String(row.mime_type),
    uploaded_by: row.uploaded_by ? Number(row.uploaded_by) : null,
    uploaded_at: String(row.uploaded_at),
  };
}

export async function listAssetFiles(assetId: number): Promise<AssetFile[]> {
  const db = await getDatabase();
  const stmt = db.prepare("select * from asset_files where asset_id = $asset_id order by uploaded_at desc");
  stmt.bind({ $asset_id: assetId });
  const items: AssetFile[] = [];
  while (stmt.step()) {
    items.push(mapRow(stmt.getAsObject()));
  }
  stmt.free();
  return items;
}

export async function addAssetFile(assetId: number, input: AssetFileInput): Promise<AssetFile> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  db.run(
    `insert into asset_files (asset_id, filename, file_data_base64, file_size, mime_type, uploaded_by, uploaded_at)
     values ($asset_id, $filename, $file_data_base64, $file_size, $mime_type, $uploaded_by, $uploaded_at);`,
    {
      $asset_id: assetId,
      $filename: input.filename,
      $file_data_base64: input.file_data_base64,
      $file_size: input.file_size,
      $mime_type: input.mime_type,
      $uploaded_by: input.uploaded_by ?? null,
      $uploaded_at: now,
    },
  );
  const stmt = db.prepare("select * from asset_files where rowid = last_insert_rowid() limit 1");
  stmt.step();
  const file = mapRow(stmt.getAsObject());
  stmt.free();
  return file;
}

export async function updateAssetFile(id: number, input: AssetFileInput): Promise<AssetFile> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  db.run(
    `update asset_files
     set filename = $filename,
         file_data_base64 = $file_data_base64,
         file_size = $file_size,
         mime_type = $mime_type,
         uploaded_by = $uploaded_by,
         uploaded_at = $uploaded_at
     where id = $id;`,
    {
      $id: id,
      $filename: input.filename,
      $file_data_base64: input.file_data_base64,
      $file_size: input.file_size,
      $mime_type: input.mime_type,
      $uploaded_by: input.uploaded_by ?? null,
      $uploaded_at: now,
    },
  );
  const stmt = db.prepare("select * from asset_files where id = $id limit 1");
  stmt.bind({ $id: id });
  stmt.step();
  const file = mapRow(stmt.getAsObject());
  stmt.free();
  return file;
}

export async function deleteAssetFile(id: number): Promise<void> {
  const db = await getDatabase();
  db.run("delete from asset_files where id = $id", { $id: id });
}
