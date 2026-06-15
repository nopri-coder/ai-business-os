"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.traceMiddleware = traceMiddleware;
const tracer_1 = require("../observability/tracer");
/**
 * =====================================
 * HYPERSCALE TRACE MIDDLEWARE
 * =====================================
 */
function traceMiddleware(req, res, next) {
    const traceId = tracer_1.Tracer.createTraceId();
    tracer_1.Tracer.attach(req, traceId);
    res.setHeader("x-trace-id", traceId);
    console.log({
        traceId,
        path: req.path,
        method: req.method,
        ts: Date.now(),
    });
    next();
}
