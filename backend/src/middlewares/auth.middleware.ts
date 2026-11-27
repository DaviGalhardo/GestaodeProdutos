import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { HttpError } from "../utils/http-error.js";

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next(new HttpError(401, "Autenticação necessária."));
  const secret = process.env.JWT_SECRET;
  if (!secret) return next(new HttpError(500, "Autenticação não configurada."));
  try {
    const payload = jwt.verify(header.slice(7), secret);
    if (typeof payload === "string" || !payload.sub || typeof payload.email !== "string") throw new Error("Invalid token payload");
    req.user = { id: payload.sub, email: payload.email, name: "" };
    return next();
  } catch {
    return next(new HttpError(401, "Token inválido ou expirado."));
  }
}
