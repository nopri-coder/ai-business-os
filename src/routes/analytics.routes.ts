import { Router } from "express";
import { AnalyticsController } from "../controllers/analytics.controller";

const router = Router();
const controller = new AnalyticsController();

// dashboard overview
router.get("/analytics/:businessId", controller.summary.bind(controller));

// monthly chart
router.get("/analytics/:businessId/monthly", controller.monthly.bind(controller));

// top usage
router.get("/analytics/:businessId/top", controller.topUsage.bind(controller));

export default router;
