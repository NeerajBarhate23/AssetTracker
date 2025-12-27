export type Role = "admin" | "shop" | "operator";
export type AssetCategory = "tool-room-spm" | "cnc" | "workstation" | "material-handling";
export type AssetStatus = "active" | "maintenance" | "inactive" | "retired";
export type Criticality = "high" | "medium" | "low";
export type MovementStatus = "pending" | "approved" | "in_transit" | "completed" | "rejected";

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  department: string | null;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

export interface Asset {
  id: number;
  asset_uid: string;
  name: string;
  category: AssetCategory;
  status: AssetStatus;
  location: string;
  criticality: Criticality;
  owner_department: string | null;
  make: string | null;
  model: string | null;
  serial_number: string | null;
  purchase_date: string | null;
  warranty_expiry: string | null;
  last_maintenance_date: string | null;
  next_maintenance_date: string | null;
  assigned_to: number | null;
  specifications: string | null;
  notes: string | null;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface AssetFile {
  id: number;
  asset_id: number;
  filename: string;
  file_data_base64: string;
  file_size: number;
  mime_type: string;
  uploaded_by: number | null;
  uploaded_at: string;
}

export interface Migration {
  version: number;
  up: string;
}

export interface Movement {
  id: number;
  asset_id: number;
  from_location: string | null;
  to_location: string | null;
  requested_by: number | null;
  request_reason: string | null;
  request_at: string | null;
  approved_by: number | null;
  approved_at: string | null;
  status: MovementStatus;
  dispatch_at: string | null;
  receipt_at: string | null;
  sla_deadline_at: string | null;
  rejection_reason: string | null;
}

export interface Activity {
  id: number;
  user_id: number | null;
  action: string;
  entity_type: string;
  entity_id: number | null;
  details: string | null;
  created_at: string;
}
