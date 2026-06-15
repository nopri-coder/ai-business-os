"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const crypto_1 = __importDefault(require("crypto"));
const ai_queue_1 = require("../queue/ai.queue");
const database_1 = require("../config/database");
const stream_manager_1 = require("../streaming/stream.manager");
const router = (0, express_1.Router)();
const streamManager = new stream_manager_1.StreamManager();
router.post("/stream", async (req, res) => {
    const { businessId, message } = req.body;
    const traceId = crypto_1.default.randomUUID();
    const streamId = crypto_1.default.randomUUID();
    if (!businessId || !message) {
        return res.status(400).json({
            success: false,
            message: "businessId and message required",
        });
    }
    // SSE HEADERS
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.write(`event: meta\ndata: ${JSON.stringify({ streamId })}\n\n`);
    try {
        // CREATE DB JOB
        const inserted = await database_1.db.query(`
      INSERT INTO ai_jobs (
        business_id,
        provider,
        prompt,
        status
      )
      VALUES ($1, 'gemini', $2, 'queued')
      RETURNING id
      `, [businessId, message]);
        const dbJobId = inserted.rows[0].id;
        // PUSH QUEUE
        await ai_queue_1.aiQueue.add("ai-stream", {
            dbJobId,
            businessId,
            prompt: message,
            traceId,
            streamId,
        });
        // =========================================
        // REAL STREAM LISTENER
        // =========================================
        streamManager.subscribe(streamId, (token) => {
            res.write(`data: ${token}\n\n`);
        });
        streamManager.onEnd(streamId, () => {
            res.write(`event: done\ndata: {"ok":true}\n\n`);
            res.end();
        });
        streamManager.onError(streamId, (err) => {
            res.write(`event:error\ndata: ${JSON.stringify({ error: err })}\n\n`);
            res.end();
        });
    }
    catch (err) {
        console.error(err);
        res.end();
    }
});
exports.default = router;
