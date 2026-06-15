import { AsyncLocalStorage } from "async_hooks";

export interface TraceContext {
  requestId: string;
  businessId: string;
  customerId?: string;
  conversationId?: string;
  jobId?: string;
}

const storage =
  new AsyncLocalStorage<TraceContext>();

let currentTrace:
  TraceContext | null = null;

export function setTrace(
  trace: TraceContext
) {
  currentTrace = trace;
}

export function clearTrace() {
  currentTrace = null;
}

export function getTrace() {
  return currentTrace;
}

export function runTrace(
  trace: TraceContext,
  callback: () => Promise<any>
) {
  return storage.run(trace, callback);
}