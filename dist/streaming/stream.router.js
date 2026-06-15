"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StreamRouter = void 0;
const openai_stream_1 = require("./openai.stream");
class StreamRouter {
    openai = new openai_stream_1.OpenAIStreamProvider();
    async route(provider) {
        switch (provider) {
            case "openai":
                return this.openai;
            default:
                throw new Error(`UNKNOWN_PROVIDER: ${provider}`);
        }
    }
}
exports.StreamRouter = StreamRouter;
