"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventType = exports.eventBus = void 0;
exports.publish = publish;
exports.subscribe = subscribe;
const events_1 = require("events");
exports.eventBus = new events_1.EventEmitter();
var EventType;
(function (EventType) {
    EventType["AI_JOB_CREATED"] = "AI_JOB_CREATED";
    EventType["AI_JOB_COMPLETED"] = "AI_JOB_COMPLETED";
    EventType["AI_JOB_FAILED"] = "AI_JOB_FAILED";
    EventType["BILLING_UPDATED"] = "BILLING_UPDATED";
    EventType["CUSTOMER_MESSAGE"] = "CUSTOMER_MESSAGE";
})(EventType || (exports.EventType = EventType = {}));
function publish(event, payload) {
    exports.eventBus.emit(event, payload);
}
function subscribe(event, handler) {
    exports.eventBus.on(event, handler);
}
