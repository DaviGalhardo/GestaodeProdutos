import type { Request, Response } from "express";
import { dashboardService } from "../services/dashboard.service.js";

export const dashboardController = { async get(req: Request, res: Response) { res.json({ data: await dashboardService.get(req.user!.id) }); } };
