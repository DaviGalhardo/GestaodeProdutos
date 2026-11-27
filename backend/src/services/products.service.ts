import { z } from "zod";
import { prisma } from "../config/database.js";
import { HttpError } from "../utils/http-error.js";

const productSchema = z.object({
  name: z.string().trim().min(2).max(120), description: z.string().max(1000).default(""),
  category: z.string().trim().min(1).max(80), sku: z.string().trim().min(1).max(50),
  purchasePrice: z.coerce.number().min(0), salePrice: z.coerce.number().min(0),
  minimumStock: z.coerce.number().int().min(0),
});
const createSchema = productSchema.extend({ quantity: z.coerce.number().int().min(0) });

export const productsService = {
  async list(userId: string, query: Record<string, unknown>) {
    const search = typeof query.search === "string" ? query.search.trim() : "";
    const category = typeof query.category === "string" ? query.category.trim() : "";
    const status = typeof query.status === "string" ? query.status : "";
    const where: any = { userId };
    if (search) where.OR = [{ name: { contains: search, mode: "insensitive" } }, { sku: { contains: search, mode: "insensitive" } }];
    if (category) where.category = category;
    if (status === "low") where.quantity = { gt: 0, lte: prisma.product.fields.minimumStock };
    if (status === "out") where.quantity = 0;
    // Comparação de colunas não é portável via query builder: baixo estoque é filtrado após o select.
    const rows = await prisma.product.findMany({ where: status === "low" ? { userId, ...(search ? { OR: where.OR } : {}), ...(category ? { category } : {}) } : where, orderBy: { createdAt: "desc" } });
    return status === "low" ? rows.filter((product) => product.quantity > 0 && product.quantity <= product.minimumStock) : rows;
  },
  async categories(userId: string) {
    const rows = await prisma.product.findMany({ where: { userId }, distinct: ["category"], select: { category: true }, orderBy: { category: "asc" } });
    return rows.map((row) => row.category);
  },
  async get(userId: string, id: string) {
    const product = await prisma.product.findFirst({ where: { id, userId }, include: { _count: { select: { movements: true } } } });
    if (!product) throw new HttpError(404, "Produto não encontrado.");
    return product;
  },
  async create(userId: string, input: unknown) {
    const data = createSchema.parse(input);
    return prisma.product.create({ data: { ...data, userId } });
  },
  async update(userId: string, id: string, input: unknown) {
    const data = productSchema.partial().parse(input);
    const exists = await prisma.product.findFirst({ where: { id, userId }, select: { id: true } });
    if (!exists) throw new HttpError(404, "Produto não encontrado.");
    return prisma.product.update({ where: { id }, data });
  },
  async remove(userId: string, id: string) {
    const exists = await prisma.product.findFirst({ where: { id, userId }, select: { id: true } });
    if (!exists) throw new HttpError(404, "Produto não encontrado.");
    await prisma.product.delete({ where: { id } });
    return { message: "Produto excluído." };
  },
};
