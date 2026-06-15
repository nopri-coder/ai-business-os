import { EventEmitter } from "events";

export const eventBus =
new EventEmitter();

export const EVENTS = {
AI_COMPLETED:
"ai.completed",

AI_FAILED:
"ai.failed",

USAGE_UPDATED:
"usage.updated",

BILLING_UPDATED:
"billing.updated",

STRIPE_SUCCESS:
"stripe.success",

STRIPE_FAILED:
"stripe.failed",
};
