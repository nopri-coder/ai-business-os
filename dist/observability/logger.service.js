"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggerService = void 0;
exports.logEvent = logEvent;
const trace_context_1 = require("./trace.context");
function logEvent(event) {
    console.log(JSON.stringify({
        time: new Date().toISOString(),
        ...event,
    }));
}
class LoggerService {
    log(event, data) {
        const trace = (0, trace_context_1.getTrace)();
        console.log(JSON.stringify({
            event,
            traceId: trace?.requestId ?? null,
            businessId: trace?.businessId ?? null,
            customerId: trace?.customerId ?? null,
            conversationId: trace?.conversationId ?? null,
            jobId: trace?.jobId ?? null,
            timestamp: new Date().toISOString(),
            data: data ?? null,
        }));
    }
    error(event, error) {
        const trace = (0, trace_context_1.getTrace)();
        console.error(JSON.stringify({
            event,
            traceId: trace?.requestId ?? null,
            businessId: trace?.businessId ?? null,
            customerId: trace?.customerId ?? null,
            conversationId: trace?.conversationId ?? null,
            jobId: trace?.jobId ?? null,
            error: error?.message ?? error,
            stack: error?.stack ?? null,
            timestamp: new Date().toISOString(),
        }));
    }
}
exports.LoggerService = LoggerService;
