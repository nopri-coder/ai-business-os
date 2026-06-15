import { AIProvider } from "./providers";
import { GeminiProvider } from "./providers/gemini.provider";
import { OpenAIProvider } from "./providers/openai.provider";
import { GrokProvider } from "./providers/grok.provider";
import { SmartRouterEngine } from "./engines/smart-router.engine";

export class AIRouter {

  private gemini = new GeminiProvider();
  private openai = new OpenAIProvider();
  private grok = new GrokProvider();
  private smartRouter = new SmartRouterEngine();

  async route(
    provider: string,
    prompt: string,
    apiKey?: string,
    model?: string
  ) {

    const autoProvider =
      this.smartRouter.route(prompt);

    const selectedProvider =
      provider || autoProvider;

    const tryRun = async (
      name: string,
      fn: () => Promise<string>
    ) => {

      try {

        const response = await fn();

        return {
          provider: name,
          response
        };

      } catch (err) {

        console.error(
          `[${name}] failed`,
          err
        );

        return null;
      }
    };

    switch (selectedProvider) {

      case AIProvider.GEMINI:

        return await tryRun(
          "gemini",
          () =>
            this.gemini.generate(
              prompt,
              apiKey!,
              model
            )
        );

      case AIProvider.OPENAI:

        return await tryRun(
          "openai",
          () =>
            this.openai.generate(
              prompt,
              apiKey!
            )
        );

      case AIProvider.GROK:

        return await tryRun(
          "grok",
          () =>
            this.grok.generate(
              prompt,
              apiKey!
            )
        );

      default:
        throw new Error(
          "Provider not supported"
        );
    }
  }
}