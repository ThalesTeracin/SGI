import { Router, Request, Response } from "express";
import { authMiddleware, authorize } from "../middleware/auth.middleware";
import prisma from "../config/prisma";

const router = Router();

router.get(
  "/stats",
  authMiddleware,
  authorize(
    "super_admin",
    "admin",
    "engineer",
    "technician",
    "attendant",
    "client"
  ),
  async (req: Request, res: Response) => {
    const tenantId = req.tenantId!;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalInspections,
      inspectionsByStatus,
      inspectionsThisMonth,
      totalClients,
      totalEquipments,
      recentInspections,
      inspectionsNeedingAttention,
      overdueEquipments,
    ] = await Promise.all([
      prisma.inspection.count({
        where: { tenantId, deletedAt: null },
      }),
      prisma.inspection.groupBy({
        by: ["status"],
        where: { tenantId, deletedAt: null },
        _count: { id: true },
      }),
      prisma.inspection.count({
        where: {
          tenantId,
          deletedAt: null,
          inspectionDate: { gte: startOfMonth },
        },
      }),
      prisma.client.count({
        where: { tenantId, deletedAt: null },
      }),
      prisma.equipment.count({
        where: { tenantId, deletedAt: null },
      }),
      prisma.inspection.findMany({
        where: { tenantId, deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          inspectionNumber: true,
          status: true,
          inspectionDate: true,
          equipment: { select: { id: true, name: true } },
          client: { select: { id: true, name: true } },
          inspectionType: { select: { id: true, name: true } },
        },
      }),
      prisma.irregularity.findMany({
        where: {
          tenantId,
          status: "aberta",
          criticidade: { in: ["critica", "alta"] },
          inspection: { deletedAt: null },
        },
        select: {
          id: true,
          title: true,
          criticidade: true,
          inspection: {
            select: {
              id: true,
              inspectionNumber: true,
              inspectionDate: true,
              equipment: { select: { id: true, name: true } },
            },
          },
        },
        take: 10,
        orderBy: { createdAt: "desc" },
      }),
      prisma.equipment.count({
        where: {
          tenantId,
          deletedAt: null,
          nextInspection: { lt: now },
          status: "ativo",
        },
      }),
    ]);

    const statusBreakdown = inspectionsByStatus.reduce(
      (acc, item) => ({ ...acc, [item.status]: item._count.id }),
      {} as Record<string, number>
    );

    res.json({
      success: true,
      data: {
        inspections: {
          total: totalInspections,
          byStatus: statusBreakdown,
          thisMonth: inspectionsThisMonth,
        },
        clients: { total: totalClients },
        equipments: { total: totalEquipments },
        recentInspections,
        inspectionsNeedingAttention: inspectionsNeedingAttention.map((ir) => ({
          irregularityId: ir.id,
          irregularityTitle: ir.title,
          criticidade: ir.criticidade,
          ...ir.inspection,
        })),
        overdueEquipments,
      },
    });
  }
);

export default router;
