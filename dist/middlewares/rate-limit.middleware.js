"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enterpriseRateLimit = enterpriseRateLimit;
const map = new Map();
/**

* =====================================
* ENTERPRISE RATE LIMIT
* =====================================
* - Tenant scoped
* - 60 requests / minute
* - Easy upgrade to Redis later
* =====================================
  */
function enterpriseRateLimit(req, res, next) {
    const tenant = req.tenant?.businessId;
    if (!tenant) {
        return next();
    }
    const now = Date.now();
    const record = map.get(tenant);
    if (!record || now - record.ts > 60_000) {
        map.set(tenant, {
            count: 1,
            ts: now,
        });
        return next();
    }
    record.count++;
    if (record.count > 60) {
        return res.status(429).json({
            success: false,
            message: "Rate limit exceeded (tenant scoped)",
        });
    }
    next();
}
