import { Router } from "express";
import crypto from "crypto";

import { aiQueue } from "../queue/ai.queue";
import { db } from "../config/database";
import { StreamManager } from "../streaming/stream.manager";

const router = Router();
const streamManager = new StreamManager();

router.post("/stream", async (req, res) => {
  const { businessId, message } = req.body;

  const traceId = crypto.randomUUID();
  const streamId = crypto.randomUUID();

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
    const inserted = await db.query(
      `
      INSERT INTO ai_jobs (
        business_id,
        provider,
        prompt,
        status
      )
      VALUES ($1, 'gemini', $2, 'queued')
      RETURNING id
      `,
      [businessId, message]
    );

    const dbJobId = inserted.rows[0].id;

    // PUSH QUEUE
    await aiQueue.add("ai-stream", {
      dbJobId,
      businessId,
      prompt: message,
      traceId,
      streamId,
    });

    // =========================================
    // REAL STREAM LISTENER
    // =========================================
    streamManager.subscribe(streamId, (token: string) => {
      res.write(`data: ${token}\n\n`);
    });

    streamManager.onEnd(streamId, () => {
      res.write(`event: done\ndata: {"ok":true}\n\n`);
      res.end();
    });

    streamManager.onError(streamId, (err: string) => {
      res.write(`event:error\ndata: ${JSON.stringify({ error: err })}\n\n`);
      res.end();
    });
  } catch (err) {
    console.error(err);
    res.end();
  }
});

export default router;
