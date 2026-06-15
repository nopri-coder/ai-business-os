"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIRouter = void 0;
const providers_1 = require("./providers");
const gemini_provider_1 = require("./providers/gemini.provider");
const openai_provider_1 = require("./providers/openai.provider");
const grok_provider_1 = require("./providers/grok.provider");
const smart_router_engine_1 = require("./engines/smart-router.engine");
class AIRouter {
    gemini = new gemini_provider_1.GeminiProvider();
    openai = new openai_provider_1.OpenAIProvider();
    grok = new grok_provider_1.GrokProvider();
    smartRouter = new smart_router_engine_1.SmartRouterEngine();
    async route(provider, prompt, apiKey, model) {
        const autoProvider = this.smartRouter.route(prompt);
        const selectedProvider = provider || autoProvider;
        const tryRun = async (name, fn) => {
            try {
                const response = await fn();
                return {
                    provider: name,
                    response
                };
            }
            catch (err) {
                console.error(`[${name}] failed`, err);
                return null;
            }
        };
        switch (selectedProvider) {
            case providers_1.AIProvider.GEMINI:
                return await tryRun("gemini", () => this.gemini.generate(prompt, apiKey, model));
            case providers_1.AIProvider.OPENAI:
                return await tryRun("openai", () => this.openai.generate(prompt, apiKey));
            case providers_1.AIProvider.GROK:
                return await tryRun("grok", () => this.grok.generate(prompt, apiKey));
            default:
                throw new Error("Provider not supported");
        }
    }
}
exports.AIRouter = AIRouter;
