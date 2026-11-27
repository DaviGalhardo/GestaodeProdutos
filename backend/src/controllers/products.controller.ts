import type { Request, Response } from "express";
import { productsService } from "../services/products.service.js";

export const productsController = {
  async list(req: Request, res: Response) { res.json({ data: await productsService.list(req.user!.id, req.query as Record<string, unknown>) }); },
  async categories(req: Request, res: Response) { res.json({ data: await productsService.categories(req.user!.id) }); },
  async get(req: Request, res: Response) { res.json({ data: await productsService.get(req.user!.id, req.params.id.toString()) }); },
  async create(req: Request, res: Response) { res.status(201).json({ data: await productsService.create(req.user!.id, req.body) }); },
  async update(req: Request, res: Response) { res.json({ data: await productsService.update(req.user!.id, req.params.id.toString(), req.body) }); },
  async remove(req: Request, res: Response) { res.json({ data: await productsService.remove(req.user!.id, req.params.id.toString()) }); },
};
