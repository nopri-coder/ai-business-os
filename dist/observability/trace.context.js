"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setTrace = setTrace;
exports.clearTrace = clearTrace;
exports.getTrace = getTrace;
exports.runTrace = runTrace;
const async_hooks_1 = require("async_hooks");
const storage = new async_hooks_1.AsyncLocalStorage();
let currentTrace = null;
function setTrace(trace) {
    currentTrace = trace;
}
function clearTrace() {
    currentTrace = null;
}
function getTrace() {
    return currentTrace;
}
function runTrace(trace, callback) {
    return storage.run(trace, callback);
}
