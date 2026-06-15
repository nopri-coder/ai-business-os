"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimitMiddleware = rateLimitMiddleware;
const map = new Map();
function rateLimitMiddleware(req, res, next) {
    const ip = req.ip || "unknown";
    const now = Date.now();
    const last = map.get(ip) || 0;
    if (now - last < 300) {
        return res.status(429).json({
            error: "RATE_LIMIT",
        });
    }
    map.set(ip, now);
    next();
}
