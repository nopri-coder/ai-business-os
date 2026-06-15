"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tracer = void 0;
const crypto_1 = __importDefault(require("crypto"));
/**
 * =====================================
 * DISTRIBUTED TRACING CORE
 * =====================================
 */
class Tracer {
    static createTraceId() {
        return crypto_1.default.randomUUID();
    }
    static attach(req, traceId) {
        req.traceId = traceId;
    }
}
exports.Tracer = Tracer;
