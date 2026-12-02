import { prisma } from "./prisma";

export async function writeAuditLog(params: {
  requestId?: number | null;
  userId: number;
  action: string;
  details?: string;
}) {
  return prisma.auditLog.create({
    data: {
      requestId: params.requestId ?? null,
      userId: params.userId,
      action: params.action,
      details: params.details ?? null,
    },
  });
}
