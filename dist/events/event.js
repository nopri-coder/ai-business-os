"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EVENTS = exports.eventBus = void 0;
const events_1 = require("events");
exports.eventBus = new events_1.EventEmitter();
exports.EVENTS = {
    AI_COMPLETED: "ai.completed",
    AI_FAILED: "ai.failed",
    USAGE_UPDATED: "usage.updated",
    BILLING_UPDATED: "billing.updated",
    STRIPE_SUCCESS: "stripe.success",
    STRIPE_FAILED: "stripe.failed",
};
