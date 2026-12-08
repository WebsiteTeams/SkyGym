export const ADMIN_ROLES_LIST = ["owner", "editor"] as const;
export type Role = (typeof ADMIN_ROLES_LIST)[number];

/**
 * owner  – full access, incl. site settings and admin users
 * editor – content, memberships, enquiries and bookings
 */
export function canManageSettings(role: Role) {
  return role === "owner";
}
