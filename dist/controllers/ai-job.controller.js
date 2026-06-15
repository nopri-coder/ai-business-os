"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIJobController = void 0;
const ai_job_repository_1 = require("../repositories/ai-job.repository");
class AIJobController {
    repo = new ai_job_repository_1.AIJobRepository();
    async getById(req, res) {
        const id = String(req.params.id);
        const job = await this.repo.findById(id);
        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
            });
        }
        return res.json({
            success: true,
            job,
        });
    }
    async getByBusiness(req, res) {
        const businessId = String(req.params.businessId);
        const jobs = await this.repo.findByBusiness(businessId);
        return res.json({
            success: true,
            jobs,
        });
    }
}
exports.AIJobController = AIJobController;
