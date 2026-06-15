import { Worker, Job } from "bullmq";
import { redis } from "../config/redis";
import { db } from "../config/database";
import { io } from "../realtime/ws.server";
import { randomUUID } from "crypto";

export const whatsappWorker = new Worker(
  "whatsapp-ingestion",
  async (job: Job) => {
    const msg = job.data;
    const messageId = msg.messageId || randomUUID();

    const exists = await db.query(
      `SELECT id FROM whatsapp_messages WHERE message_id=$1 LIMIT 1`,
      [messageId]
    );

    if (exists.rows.length > 0) return "DUPLICATE";

    await db.query(
      `
      INSERT INTO whatsapp_messages(
        message_id,
        business_id,
        customer_id,
        phone,
        text,
        status,
        created_at
      )
      VALUES ($1,$2,$3,$4,$5,'received',NOW())
      `,
      [
        messageId,
        msg.businessId,
        msg.customerId,
        msg.phone,
        msg.text,
      ]
    );

    await db.query(
      `
      INSERT INTO ai_jobs(
        business_id,
        provider,
        prompt,
        status,
        source
      )
      VALUES ($1,'whatsapp-ai',$2,'queued','whatsapp')
      `,
      [msg.businessId, msg.text]
    );

    io?.to(msg.businessId).emit("whatsapp-received", {
      messageId,
      text: msg.text,
      customerId: msg.customerId,
      timestamp: Date.now(),
    });

    return "FORWARDED";
  },
  {
    connection: redis as any,
    concurrency: 20,
  }
);
