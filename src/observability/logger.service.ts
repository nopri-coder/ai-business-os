import { getTrace } from "./trace.context";
export function logEvent(event: any) {
  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      ...event,
    })
  );
}
export class LoggerService {

log(event: string, data?: any) {

const trace = getTrace();

console.log(
  JSON.stringify({
    event,
    traceId: trace?.requestId ?? null,
    businessId: trace?.businessId ?? null,
    customerId: trace?.customerId ?? null,
    conversationId: trace?.conversationId ?? null,
    jobId: trace?.jobId ?? null,
    timestamp: new Date().toISOString(),
    data: data ?? null,
  })
);

}

error(event: string, error: any) {

const trace = getTrace();

console.error(
  JSON.stringify({
    event,
    traceId: trace?.requestId ?? null,
    businessId: trace?.businessId ?? null,
    customerId: trace?.customerId ?? null,
    conversationId: trace?.conversationId ?? null,
    jobId: trace?.jobId ?? null,
    error: error?.message ?? error,
    stack: error?.stack ?? null,
    timestamp: new Date().toISOString(),
  })
);

}
}