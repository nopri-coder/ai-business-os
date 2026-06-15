import { Queue } from "bullmq";
import { redis } from "../config/redis";

export const whatsappResponseQueue = new Queue(
"whatsapp-response",
{
connection: redis as any,
}
);

export async function enqueueResponse(payload: {
businessId: string;
customerId: string;
phone: string;
message: string;
messageId?: string;
}) {
await whatsappResponseQueue.add(
"send-response",
payload,
{
attempts: 5,
backoff: {
type: "exponential",
delay: 3000,
},
removeOnComplete: true,
}
);
}
