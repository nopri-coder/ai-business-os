import express from "express";
import { StreamManager } from "../streaming/stream.manager";
import { StreamRouter } from "../streaming/stream.router";
import { AgentOrchestrator } from "../agent/agent.orchestrator";
import { randomUUID } from "crypto";

const router = express.Router();

const streamManager = new StreamManager();
const streamRouter = new StreamRouter();
const orchestrator = new AgentOrchestrator(
  streamManager,
  streamRouter
);

router.get("/agent-stream", async (req, res) => {
  const { prompt, provider, apiKey, model } = req.query as any;

  const streamId = randomUUID();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  streamManager.start(streamId);

  streamManager.on(streamId, (chunk) => {
    res.write(`data: ${JSON.stringify(chunk)}\n\n`);
  });

  await orchestrator.execute({
    streamId,
    provider,
    prompt,
    apiKey,
    model,
    context: {},
  });
});

export default router;
