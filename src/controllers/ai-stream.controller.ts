import { Request, Response } from "express";
import { AIRouter } from "../ai/router";
import { io } from "../realtime/ws.server";
import crypto from "crypto";

export class AIStreamController {
  private router = new AIRouter();

  async stream(req: Request, res: Response) {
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

    const jobId = crypto.randomUUID();

    // =========================
    // WS STATUS START
    // =========================
    io.to(businessId).emit("job-update", {
      jobId,
      status: "processing",
    });

    try {
      const result = await this.router.route(provider, message);

      if (!result) throw new Error("AI failed");

      const chunks = result.response.split(" ");

      // =========================
      // STREAM TOKENS
      // =========================
      for (const chunk of chunks) {
        res.write(`data: ${JSON.stringify({ token: chunk })}\n\n`);

        io.to(businessId).emit("job-chunk", {
          jobId,
          token: chunk,
        });

        await new Promise((r) => setTimeout(r, 40));
      }

      // =========================
      // DONE EVENT
      // =========================
      io.to(businessId).emit("job-update", {
        jobId,
        status: "completed",
        response: result.response,
      });

      res.write(`data: [DONE]\n\n`);
      res.end();
    } catch (err) {
      io.to(businessId).emit("job-update", {
        jobId,
        status: "failed",
      });

      res.write(`data: ERROR\n\n`);
      res.end();
    }
  }
}