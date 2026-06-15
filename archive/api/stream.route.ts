import express from "express";
import { StreamManager } from "../streaming/stream.manager";
import { StreamRouter } from "../streaming/stream.router";
import { randomUUID } from "crypto";

const router = express.Router();
const streamManager = new StreamManager();
const streamRouter = new StreamRouter();

router.get("/stream", async (req, res) => {
  const { prompt, provider, apiKey, model } = req.query as any;

  const streamId = randomUUID();

  // SSE HEADERS
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  streamManager.start(streamId);

  const providerImpl = await streamRouter.route(provider);

  streamManager.on(streamId, (chunk) => {
    res.write(`data: ${JSON.stringify(chunk)}\n\n`);
  });

const stream =
  providerImpl.streamRaw({
    prompt,
    apiKey,
    model,
  });

for await (const chunk of stream) {

  streamManager.push(
    streamId,
    chunk
  );

  res.write(
    `data: ${JSON.stringify(chunk)}\n\n`
  );
}

streamManager.end(streamId);

res.end();
});

export default router;
