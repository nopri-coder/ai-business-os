"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROVIDERS = exports.Provider = void 0;
var Provider;
(function (Provider) {
    Provider["GEMINI"] = "gemini";
    Provider["OPENAI"] = "openai";
    Provider["GROK"] = "grok";
    Provider["CLAUDE"] = "claude";
    Provider["DEEPSEEK"] = "deepseek";
})(Provider || (exports.Provider = Provider = {}));
exports.PROVIDERS = [
    Provider.GEMINI,
    Provider.OPENAI,
    Provider.GROK,
    Provider.CLAUDE,
    Provider.DEEPSEEK
];
