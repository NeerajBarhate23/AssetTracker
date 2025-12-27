const rolePermissions = {
    admin: { canManageAssets: true, canManageMovements: true, canManageUsers: true },
    shop: { canManageAssets: true, canManageMovements: true, canManageUsers: false },
    operator: { canManageAssets: false, canManageMovements: false, canManageUsers: false },
};
function get(role) {
    return role ? rolePermissions[role] : { canManageAssets: false, canManageMovements: false, canManageUsers: false };
}
export function canManageAssets(role) {
    return get(role).canManageAssets;
}
export function canManageMovements(role) {
    return get(role).canManageMovements;
}
export function canManageUsers(role) {
    return get(role).canManageUsers;
}
