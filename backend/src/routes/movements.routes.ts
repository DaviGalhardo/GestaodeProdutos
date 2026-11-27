import { Router } from "express";
import { movementsController } from "../controllers/movements.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(authenticate);
router.get("/", movementsController.list);
router.post("/", movementsController.create);
router.get("/:id", movementsController.get);
export default router;
