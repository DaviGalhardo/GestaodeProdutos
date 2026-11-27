import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { HttpError } from "../utils/http-error.js";

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, "Rota não encontrada."));
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(400).json({ error: "Dados inválidos.", details: error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })) });
  }
  if (error instanceof HttpError) return res.status(error.status).json({ error: error.message });
  const prismaCode = (error as { code?: string })?.code;
  if (prismaCode === "P2002") return res.status(400).json({ error: "Já existe um registro com esses dados (SKU ou e-mail)." });
  if (prismaCode === "P2025") return res.status(404).json({ error: "Registro não encontrado." });
  console.error(error);
  return res.status(500).json({ error: "Erro interno do servidor." });
}
