"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ai_queue_1 = require("../queue/ai.queue");
const router = (0, express_1.Router)();
router.post("/stream", async (req, res) => {
    const { businessId, message, provider } = req.body;
    if (!businessId || !message) {
        return res.status(400).json({
            success: false,
            message: "Missing businessId or message",
        });
    }
    // =========================
    // SSE HEADERS
    // =========================
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();
    // =========================
    // 1. QUEUED EVENT
    // =========================
    const job = await ai_queue_1.aiQueue.add("ai-stream-job", {
        businessId,
        message,
        provider,
    });
    res.write(`data: ${JSON.stringify({
        status: "queued",
        jobId: job.id,
    })}\n\n`);
    // =========================
    // 2. SIMPLE JOB POLLING
    // =========================
    const interval = setInterval(async () => {
        const state = await job.getState();
        res.write(`data: ${JSON.stringify({
            jobId: job.id,
            status: state,
        })}\n\n`);
        if (state === "completed") {
            const result = await job.returnvalue;
            res.write(`data: ${JSON.stringify({
                status: "done",
                result,
            })}\n\n`);
            clearInterval(interval);
            res.end();
        }
        if (state === "failed") {
            res.write(`data: ${JSON.stringify({
                status: "failed",
            })}\n\n`);
            clearInterval(interval);
            res.end();
        }
    }, 800);
    // =========================
    // CLEANUP ON CLIENT CLOSE
    // =========================
    req.on("close", () => {
        clearInterval(interval);
    });
});
exports.default = router;
