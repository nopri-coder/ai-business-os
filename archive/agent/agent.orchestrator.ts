import { StreamRouter } from "../streaming/stream.router";
import { StreamManager } from "../streaming/stream.manager";
import { AgentStreamEngine } from "./agent.stream";

export class AgentOrchestrator {
constructor(
private streamManager: StreamManager,
private streamRouter: StreamRouter
) {}

async execute({
streamId,
provider,
prompt,
apiKey,
model,
context,
}: {
streamId: string;
provider: string;
prompt: string;
apiKey: string;
model: string;
context?: any;
}) {

const engine =
  new AgentStreamEngine(
    this.streamManager
  );

const providerImpl =
  await this.streamRouter.route(
    provider
  );

const llmStream =
  providerImpl.streamRaw({
    prompt,
    apiKey,
    model,
  });

await engine.run({
  streamId,
  llmStream,
  context,
});

}
}