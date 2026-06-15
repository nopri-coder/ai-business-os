"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setTenant = setTenant;
exports.getTenant = getTenant;
exports.clearTenant = clearTenant;
const async_hooks_1 = require("async_hooks");
const storage = new async_hooks_1.AsyncLocalStorage();
function setTenant(context) {
    storage.enterWith(context);
}
function getTenant() {
    return storage.getStore();
}
function clearTenant() {
    // no-op
}
