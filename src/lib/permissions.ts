import type { Role } from "./types";

const rolePermissions: Record<Role, { canManageAssets: boolean; canManageMovements: boolean; canManageUsers: boolean }> = {
  admin: { canManageAssets: true, canManageMovements: true, canManageUsers: true },
  shop: { canManageAssets: true, canManageMovements: true, canManageUsers: false },
  operator: { canManageAssets: false, canManageMovements: false, canManageUsers: false },
};

function get(role?: Role | null) {
  return role ? rolePermissions[role] : { canManageAssets: false, canManageMovements: false, canManageUsers: false };
}

export function canManageAssets(role?: Role | null) {
  return get(role).canManageAssets;
}

export function canManageMovements(role?: Role | null) {
  return get(role).canManageMovements;
}

export function canManageUsers(role?: Role | null) {
  return get(role).canManageUsers;
}
