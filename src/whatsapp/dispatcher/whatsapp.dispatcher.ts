import {
  Worker,
  Job,
} from "bullmq";

import redis from "../../config/redis";

import { db } from "../../config/database";

export class WhatsAppDispatcher {
  private initialized =
    false;

  start() {
    if (
      this.initialized
    )
      return;

    this.initialized =
      true;

    new Worker(
      "whatsapp-response",
      async (
        job: Job
      ) => {
        const {
          businessId,
          customerId,
          phone,
          message,
        } = job.data;

        try {
          console.log(
            "📤 WhatsApp SEND",
            {
              phone,
              message,
            }
          );

          await db.query(
            `
            INSERT INTO whatsapp_outbox
            (
              business_id,
              customer_id,
              phone,
              message,
              status
            )
            VALUES
            (
              $1,
              $2,
              $3,
              $4,
              'sent'
            )
            `,
            [
              businessId,
              customerId,
              phone,
              message,
            ]
          );

          return {
            success: true,
          };
        } catch (
          err
        ) {
          console.error(
            err
          );

          await db.query(
            `
            INSERT INTO whatsapp_outbox
            (
              business_id,
              customer_id,
              phone,
              message,
              status
            )
            VALUES
            (
              $1,
              $2,
              $3,
              $4,
              'failed'
            )
            `,
            [
              businessId,
              customerId,
              phone,
              message,
            ]
          );

          throw err;
        }
      },
      {
        connection:
          redis as any,

        concurrency: 20,
      }
    );
  }
}
