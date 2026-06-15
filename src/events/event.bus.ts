import { EventEmitter } from "events";

export const eventBus =
new EventEmitter();

export enum EventType {
AI_JOB_CREATED = "AI_JOB_CREATED",
AI_JOB_COMPLETED = "AI_JOB_COMPLETED",
AI_JOB_FAILED = "AI_JOB_FAILED",

BILLING_UPDATED = "BILLING_UPDATED",

CUSTOMER_MESSAGE = "CUSTOMER_MESSAGE"
}

export function publish(
event: EventType,
payload: unknown
) {
eventBus.emit(
event,
payload
);
}

export function subscribe(
event: EventType,
handler: (payload: unknown) => void
) {
eventBus.on(
event,
handler
);
}
