import Stripe from "stripe";

export class BillingService {
  private stripe = new Stripe(
    process.env.STRIPE_SECRET_KEY || "dev",
    { apiVersion: "2023-10-16" }
  );

  async createCheckoutSession(tenantId: string) {
    return this.stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID!,
          quantity: 1,
        },
      ],
      metadata: {
        tenantId,
      },
      success_url: "http://localhost:3000/success",
      cancel_url: "http://localhost:3000/cancel",
    });
  }
}
