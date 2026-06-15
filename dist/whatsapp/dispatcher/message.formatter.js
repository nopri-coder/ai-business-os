"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageFormatter = void 0;
class MessageFormatter {
    /**
     * Normalize AI output before sending to WhatsApp
     */
    format(input) {
        let msg = input.message || "";
        /**
         * Remove unsafe artifacts (prompt leakage / JSON / markdown noise)
         */
        msg = this.clean(msg);
        /**
         * WhatsApp max safe length guard
         */
        if (msg.length > 3500) {
            msg = msg.slice(0, 3490) + "...";
        }
        return msg;
    }
    /**
     * Clean AI output
     */
    clean(text) {
        return text
            .replace(/```[\s\S]*?```/g, "") // remove code blocks
            .replace(/\*\*/g, "") // markdown bold
            .replace(/__+/g, "")
            .replace(/#{1,6}\s?/g, "") // headers
            .replace(/\n{3,}/g, "\n\n")
            .trim();
    }
}
exports.MessageFormatter = MessageFormatter;
