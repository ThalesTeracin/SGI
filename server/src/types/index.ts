export interface JWTPayload {
  userId: string;
  tenantId: string;
  email: string;
  role: string;
  isSuperAdmin: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
  tenantId?: string;
}

export type UserRole = 
  | "super_admin" 
  | "admin" 
  | "engineer" 
  | "technician" 
  | "attendant" 
  | "client";

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  super_admin: 6,
  admin: 5,
  engineer: 4,
  technician: 3,
  attendant: 2,
  client: 1,
};

export const PERMISSIONS: Record<UserRole, string[]> = {
  super_admin: ["*"],
  admin: [
    "tenants:read",
    "tenants:update",
    "users:create",
    "users:read",
    "users:update",
    "users:delete",
    "audit:read",
  ],
  engineer: [
    "users:read",
    "reports:create",
    "reports:read",
    "reports:update",
    "reports:approve",
    "inspections:read",
    "equipment:read",
    "clients:read",
  ],
  technician: [
    "inspections:create",
    "inspections:read",
    "inspections:update",
    "equipment:read",
    "reports:read",
  ],
  attendant: [
    "clients:create",
    "clients:read",
    "clients:update",
    "appointments:create",
    "appointments:read",
    "appointments:update",
    "equipment:read",
  ],
  client: [
    "own-documents:read",
    "own-inspections:read",
    "own-equipment:read",
  ],
};

export function hasPermission(userRole: UserRole, permission: string): boolean {
  const permissions = PERMISSIONS[userRole] || [];
  return permissions.includes("*") || permissions.includes(permission);
}

export function canAccessTenant(userRole: UserRole, userTenantId: string, targetTenantId: string): boolean {
  if (userRole === "super_admin") return true;
  return userTenantId === targetTenantId;
}