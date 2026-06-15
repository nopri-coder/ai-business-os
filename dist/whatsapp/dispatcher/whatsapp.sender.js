"use strict";
// import { WhatsAppMetrics } from "../../observability/whatsapp.metrics";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppSender = void 0;
const metrics = {
    trackSent: (_tag) => { },
    trackFailed: (_tag) => { }
};
class WhatsAppSender {
    /**
     * Send WhatsApp message (production safe)
     */
    async send(phone, message) {
        const controller = new AbortController();
        /**
         * timeout protection (5s)
         */
        const timeout = setTimeout(() => {
            controller.abort();
        }, 5000);
        try {
            /**
             * =====================================================
             * WHATSAPP API CALL (META GRAPH API)
             * =====================================================
             */
            const response = await fetch("https://graph.facebook.com/v18.0/messages", {
                method: "POST",
                signal: controller.signal,
                headers: {
                    "Authorization": `Bearer ${process.env.WA_TOKEN}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    messaging_product: "whatsapp",
                    to: phone,
                    type: "text",
                    text: { body: message },
                }),
            });
            /**
             * =====================================================
             * ERROR HANDLING
             * =====================================================
             */
            if (!response.ok) {
                metrics.trackFailed("unknown");
                const errText = await response.text();
                throw new Error(this.mapError(response.status, errText));
            }
            const result = await response.json();
            /**
             * =====================================================
             * METRICS SUCCESS
             * =====================================================
             */
            metrics.trackSent("global");
            return result;
        }
        catch (err) {
            metrics.trackFailed("global");
            throw err;
        }
        finally {
            clearTimeout(timeout);
        }
    }
    /**
     * Map WhatsApp API errors to internal system errors
     */
    mapError(status, msg) {
        if (status === 429)
            return "RATE_LIMIT";
        if (status >= 500)
            return "WA_SEND_FAILED";
        if (status === 401)
            return "AUTH_FAILED";
        if (status === 400)
            return "INVALID_NUMBER";
        return "NETWORK_ERROR";
    }
}
exports.WhatsAppSender = WhatsAppSender;
