import type { Request, Response } from "express";
import { movementsService } from "../services/movements.service.js";

export const movementsController = {
  async list(req: Request, res: Response) { res.json({ data: await movementsService.list(req.user!.id, typeof req.query.productId === "string" ? req.query.productId : undefined) }); },
  async get(req: Request, res: Response) { res.json({ data: await movementsService.get(req.user!.id, req.params.id.toString()) }); },
  async create(req: Request, res: Response) { res.status(201).json({ data: await movementsService.create(req.user!.id, req.body) }); },
};
