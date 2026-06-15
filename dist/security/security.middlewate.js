"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.securityMiddleware = securityMiddleware;
function securityMiddleware(req, res, next) {
    const message = JSON.stringify(req.body || "");
    if (message.includes("ignore previous instructions")) {
        return res.status(403).json({
            error: "prompt_injection_detected",
        });
    }
    next();
}
