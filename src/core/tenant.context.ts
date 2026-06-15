import { AsyncLocalStorage } from "async_hooks";

export interface TenantContext {
businessId: string;
customerId?: string;
conversationId?: string;
requestId?: string;
}

const storage =
new AsyncLocalStorage<TenantContext>();

export function setTenant(
context: TenantContext
) {
storage.enterWith(context);
}

export function getTenant() {
return storage.getStore();
}

export function clearTenant() {
// no-op
}
