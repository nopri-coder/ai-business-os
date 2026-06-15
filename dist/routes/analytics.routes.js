"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const analytics_controller_1 = require("../controllers/analytics.controller");
const router = (0, express_1.Router)();
const controller = new analytics_controller_1.AnalyticsController();
// dashboard overview
router.get("/analytics/:businessId", controller.summary.bind(controller));
// monthly chart
router.get("/analytics/:businessId/monthly", controller.monthly.bind(controller));
// top usage
router.get("/analytics/:businessId/top", controller.topUsage.bind(controller));
exports.default = router;
