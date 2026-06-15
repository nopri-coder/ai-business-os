import { Router } from "express";
import Stripe from "stripe";
import {
StripeService,
getStripe,
} from "../services/stripe.service";
import { recordMetric } from "../observability/metrics";
import { eventBus, EVENTS } from "../events/event";

const router = Router();

const service =
new StripeService();

router.post(
"/webhook",
async (req, res) => {
try {
const stripe =
getStripe();

  const sig =
    req.headers[
      "stripe-signature"
    ] as string;

  let event: Stripe.Event;

  try {
    event =
      stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env
          .STRIPE_WEBHOOK_SECRET!
      );
  } catch (err: any) {
    return res
      .status(400)
      .send(err.message);
  }

  const data =
    event.data.object as any;

  const businessId =
    data?.metadata
      ?.businessId;

  if (!businessId) {
    return res
      .status(400)
      .json({
        error:
          "Missing businessId",
      });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "invoice.payment_succeeded":

      eventBus.emit(
        EVENTS.STRIPE_SUCCESS,
        {
          businessId,
        }
      );

      break;

    case "customer.subscription.deleted":

      eventBus.emit(
        EVENTS.STRIPE_FAILED,
        {
          businessId,
        }
      );

      break;
  }

  await recordMetric(
    "stripe_webhook_success",
    1
  );

  return res.json({
    received: true,
  });
} catch (err) {
  await recordMetric(
    "stripe_webhook_error",
    1
  );

  return res
    .status(500)
    .json({
      error:
        "Webhook failed",
    });
}

}
);

export default router;
