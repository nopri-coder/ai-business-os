"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIStreamController = void 0;
const router_1 = require("../ai/router");
const ws_server_1 = require("../realtime/ws.server");
const crypto_1 = __importDefault(require("crypto"));
class AIStreamController {
    router = new router_1.AIRouter();
    async stream(req, res) {
        const { businessId, message, provider } = req.body;
        if (!businessId || !message) {
            return res.status(400).json({
                error: "missing params",
            });
        }
        // =========================
        // SSE HEADERS
        // =========================
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.flushHeaders?.();
        const jobId = crypto_1.default.randomUUID();
        // =========================
        // WS STATUS START
        // =========================
        ws_server_1.io.to(businessId).emit("job-update", {
            jobId,
            status: "processing",
        });
        try {
            const result = await this.router.route(provider, message);
            if (!result)
                throw new Error("AI failed");
            const chunks = result.response.split(" ");
            // =========================
            // STREAM TOKENS
            // =========================
            for (const chunk of chunks) {
                res.write(`data: ${JSON.stringify({ token: chunk })}\n\n`);
                ws_server_1.io.to(businessId).emit("job-chunk", {
                    jobId,
                    token: chunk,
                });
                await new Promise((r) => setTimeout(r, 40));
            }
            // =========================
            // DONE EVENT
            // =========================
            ws_server_1.io.to(businessId).emit("job-update", {
                jobId,
                status: "completed",
                response: result.response,
            });
            res.write(`data: [DONE]\n\n`);
            res.end();
        }
        catch (err) {
            ws_server_1.io.to(businessId).emit("job-update", {
                jobId,
                status: "failed",
            });
            res.write(`data: ERROR\n\n`);
            res.end();
        }
    }
}
exports.AIStreamController = AIStreamController;
