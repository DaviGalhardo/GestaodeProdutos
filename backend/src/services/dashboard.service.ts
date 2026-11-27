import { prisma } from "../config/database.js";

export const dashboardService = {
  async get(userId: string) {
    const [productCount, quantity, lowStock, outOfStock, totals, recentMovements] = await Promise.all([
      prisma.product.count({ where: { userId } }),
      prisma.product.aggregate({ where: { userId }, _sum: { quantity: true } }),
      prisma.product.findMany({ where: { userId }, select: { id: true, name: true, sku: true, quantity: true, minimumStock: true } }),
      prisma.product.count({ where: { userId, quantity: 0 } }),
      prisma.stockMovement.groupBy({ by: ["type"], where: { userId }, _sum: { quantity: true } }),
      prisma.stockMovement.findMany({ where: { userId }, include: { product: { select: { id: true, name: true, sku: true } } }, orderBy: { date: "desc" }, take: 6 }),
    ]);
    const sums = Object.fromEntries(totals.map((entry) => [entry.type, entry._sum.quantity ?? 0]));
    return {
      productCount,
      totalUnits: quantity._sum.quantity ?? 0,
      lowStockProducts: lowStock.filter((product) => product.quantity > 0 && product.quantity <= product.minimumStock),
      lowStockCount: lowStock.filter((product) => product.quantity > 0 && product.quantity <= product.minimumStock).length,
      outOfStock,
      totalEntries: sums.ENTRADA ?? 0,
      totalExits: sums.SAIDA ?? 0,
      recentMovements,
    };
  },
};
