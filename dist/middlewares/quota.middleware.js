"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.quotaMiddleware = quotaMiddleware;
const quota_engine_1 = require("../quota/quota.engine");
const quotaEngine = new quota_engine_1.QuotaEngine();
async function quotaMiddleware(req, res, next) {
    const businessId = req.body.businessId ||
        req.query.businessId ||
        req.headers["x-business-id"];
    if (!businessId) {
        return res.status(400).json({
            error: "BUSINESS_ID_REQUIRED",
        });
    }
    const result = await quotaEngine.check({
        businessId: businessId,
    });
    if (!result.allowed) {
        return res.status(429).json({
            error: "QUOTA_EXCEEDED",
            reason: result.reason,
        });
    }
    next();
}
