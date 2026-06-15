"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.traceMiddleware = traceMiddleware;
const crypto_1 = __importDefault(require("crypto"));
/**
 * =====================================
 * DISTRIBUTED TRACE MIDDLEWARE
 * =====================================
 */
function traceMiddleware(req, res, next) {
    const traceId = crypto_1.default.randomUUID();
    req.traceId = traceId;
    res.setHeader("X-Trace-Id", traceId);
    console.log("[TRACE]", {
        traceId,
        path: req.path,
        method: req.method,
        ip: req.ip,
    });
    next();
}
