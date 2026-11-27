import { z } from "zod";
import { prisma } from "../config/database.js";
import { HttpError } from "../utils/http-error.js";
import { ensureSufficientStock } from "../utils/stock-rule.js";

const movementSchema = z.object({
  productId: z.string().uuid("Produto inválido."),
  type: z.enum(["ENTRADA", "SAIDA"]),
  quantity: z.coerce.number().int().positive("A quantidade deve ser maior que zero."),
  date: z.coerce.date().optional(),
  note: z.string().max(500).default(""),
});

export const movementsService = {
  async list(userId: string, productId?: string) {
    return prisma.stockMovement.findMany({ where: { userId, ...(productId ? { productId } : {}) }, include: { product: { select: { id: true, name: true, sku: true } } }, orderBy: { date: "desc" }, take: 200 });
  },
  async get(userId: string, id: string) {
    const movement = await prisma.stockMovement.findFirst({ where: { id, userId }, include: { product: true } });
    if (!movement) throw new HttpError(404, "Movimentação não encontrada.");
    return movement;
  },
  async create(userId: string, input: unknown) {
    const data = movementSchema.parse(input);
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.findFirst({ where: { id: data.productId, userId }, select: { id: true, quantity: true } });
      if (!product) throw new HttpError(404, "Produto não encontrado.");

      if (data.type === "ENTRADA") {
        await tx.product.update({ where: { id: product.id }, data: { quantity: { increment: data.quantity } } });
      } else {
        ensureSufficientStock(product.quantity, data.quantity);
        // Atualização condicional dentro da transação evita saldo negativo mesmo em requisições concorrentes.
        const changed = await tx.product.updateMany({ where: { id: product.id, userId, quantity: { gte: data.quantity } }, data: { quantity: { decrement: data.quantity } } });
        if (changed.count === 0) throw new HttpError(400, "Estoque insuficiente. O saldo foi alterado por outra operação; atualize e tente novamente.");
      }

      return tx.stockMovement.create({ data: { userId, productId: product.id, type: data.type, quantity: data.quantity, date: data.date, note: data.note }, include: { product: { select: { id: true, name: true, sku: true } } } });
    });
  },
};
