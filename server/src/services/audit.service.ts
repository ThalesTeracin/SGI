import prisma from "../config/prisma";

function safeSerialize(data: unknown): string | null {
  if (data === null || data === undefined) return null;
  try {
    return JSON.stringify(data, (_key, value) => {
      if (value instanceof Date) return value.toISOString();
      if (typeof value === "bigint") return value.toString();
      if (Array.isArray(value)) return value;
      return value;
    });
  } catch {
    return JSON.stringify({ error: "serialization_failed" });
  }
}

export async function logAudit(params: {
  tenantId: string;
  userId?: string;
  action: string;
  entity: string;
  entityId: string;
  oldData?: unknown;
  newData?: unknown;
  ipAddress?: string;
}) {
  await prisma.auditLog.create({
    data: {
      tenantId: params.tenantId,
      userId: params.userId,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      oldData: safeSerialize(params.oldData),
      newData: safeSerialize(params.newData),
      ipAddress: params.ipAddress || null,
    },
  });
}
