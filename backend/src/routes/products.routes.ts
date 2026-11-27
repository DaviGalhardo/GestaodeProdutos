import { Router } from "express";
import { productsController } from "../controllers/products.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(authenticate);
router.get("/categories", productsController.categories);
router.get("/", productsController.list);
router.post("/", productsController.create);
router.get("/:id", productsController.get);
router.put("/:id", productsController.update);
router.delete("/:id", productsController.remove);
export default router;
