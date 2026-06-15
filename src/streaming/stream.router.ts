import { OpenAIStreamProvider } from "./openai.stream";

export class StreamRouter {
private openai = new OpenAIStreamProvider();

async route(provider: string) {
switch (provider) {
case "openai":
return this.openai;

  default:
    throw new Error(`UNKNOWN_PROVIDER: ${provider}`);
}

}
}
