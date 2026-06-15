import { Router } from "express";
import { AIJobController } from "../controllers/ai-job.controller";

const router = Router();
const controller = new AIJobController();

router.get("/:id", controller.getById.bind(controller));
router.get("/business/:businessId", controller.getByBusiness.bind(controller));

export default router;
