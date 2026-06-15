"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIController = void 0;
const business_ai_config_service_1 = require("../services/business-ai-config.service");
const cache_service_1 = require("../services/cache.service");
const ai_queue_1 = require("../queue/ai.queue");
const ai_job_repository_1 = require("../repositories/ai-job.repository");
const crypto_1 = __importDefault(require("crypto"));
class AIController {
    configService = new business_ai_config_service_1.BusinessAIConfigService();
    cacheService = new cache_service_1.CacheService();
    jobRepo = new ai_job_repository_1.AIJobRepository();
    async chat(req, res) {
        try {
            const { businessId, customerId, message, } = req.body;
            if (!businessId || !customerId || !message) {
                return res.status(400).json({
                    success: false,
                    message: "businessId, customerId and message are required",
                });
            }
            const cached = await this.cacheService.get(businessId, message);
            if (cached) {
                return res.json({
                    success: true,
                    cached: true,
                    ...cached,
                });
            }
            const config = await this.configService.getByBusinessId(businessId);
            if (!config) {
                return res.status(404).json({
                    success: false,
                    message: "Business AI config not found",
                });
            }
            const priorityMap = {
                openai: 1,
                gemini: 3,
                grok: 5,
            };
            const priority = priorityMap[config.provider] ?? 5;
            const jobId = crypto_1.default.randomUUID();
            await this.jobRepo.create({
                id: jobId,
                businessId,
                provider: config.provider,
                prompt: message,
            });
            const job = await (0, ai_queue_1.addAIJob)({
                businessId,
                customerId,
                message,
                provider: config.provider,
                priority,
            });
            return res.json({
                success: true,
                queued: true,
                jobId,
                bullJobId: job.id,
                provider: config.provider,
            });
        }
        catch (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
}
exports.AIController = AIController;
