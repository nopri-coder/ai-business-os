"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ai_job_controller_1 = require("../controllers/ai-job.controller");
const router = (0, express_1.Router)();
const controller = new ai_job_controller_1.AIJobController();
router.get("/:id", controller.getById.bind(controller));
router.get("/business/:businessId", controller.getByBusiness.bind(controller));
exports.default = router;
