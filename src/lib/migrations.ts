import { type Migration } from "./types";

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    up: `
      create table if not exists users (
        id integer primary key autoincrement,
        email text not null unique,
        password_hash text not null,
        name text not null,
        role text not null,
        department text,
        created_at text not null,
        updated_at text not null
      );

      create table if not exists assets (
        id integer primary key autoincrement,
        asset_uid text not null unique,
        name text not null,
        category text not null,
        status text not null,
        location text not null,
        criticality text not null,
        owner_department text,
        make text,
        model text,
        serial_number text,
        purchase_date text,
        warranty_expiry text,
        last_maintenance_date text,
        next_maintenance_date text,
        assigned_to integer,
        specifications text,
        notes text,
        created_by integer,
        created_at text not null,
        updated_at text not null
      );

      create table if not exists movements (
        id integer primary key autoincrement,
        asset_id integer not null,
        from_location text,
        to_location text,
        requested_by integer,
        request_reason text,
        request_at text,
        approved_by integer,
        approved_at text,
        status text not null default 'pending',
        dispatch_at text,
        receipt_at text,
        sla_deadline_at text,
        rejection_reason text
      );

      create table if not exists audits (
        id integer primary key autoincrement,
        asset_id integer not null,
        audited_by integer,
        audited_at text,
        status text,
        condition text,
        issues_found text,
        recommendations text,
        notes text,
        photos text
      );

      create table if not exists activities (
        id integer primary key autoincrement,
        user_id integer,
        action text not null,
        entity_type text not null,
        entity_id integer,
        details text,
        created_at text not null
      );

      create table if not exists asset_files (
        id integer primary key autoincrement,
        asset_id integer not null,
        filename text not null,
        file_data_base64 text not null,
        file_size integer not null,
        mime_type text not null,
        uploaded_by integer,
        uploaded_at text not null
      );

      create table if not exists settings (
        id integer primary key check (id = 1),
        default_sla_hours integer default 24,
        theme text,
        notifications text,
        backup_info text
      );

      insert into settings (id, default_sla_hours) values (1, 24)
        on conflict(id) do nothing;
    `,
  },
];
