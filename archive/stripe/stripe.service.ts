import Stripe from "stripe";

const stripeKey = process.env.STRIPE_SECRET_KEY;

let stripeClient: Stripe | null = null;

if (stripeKey) {
stripeClient = new Stripe(stripeKey, {
apiVersion: "2024-06-20",
});
} else {
console.warn(
"⚠️ STRIPE_SECRET_KEY not configured. Stripe disabled."
);
}

export function getStripe(): Stripe {
if (!stripeClient) {
throw new Error(
"Stripe not configured"
);
}

return stripeClient;
}

export async function createCheckoutSession(
businessId: string
) {
const stripe = getStripe();

return stripe.checkout.sessions.create({
payment_method_types: ["card"],
mode: "subscription",
line_items: [
{
price: process.env.STRIPE_PRICE_ID!,
quantity: 1,
},
],
metadata: {
businessId,
},
success_url:
process.env.STRIPE_SUCCESS_URL!,
cancel_url:
process.env.STRIPE_CANCEL_URL!,
});
}

export class StripeService {
async createCustomer(
email: string,
businessId: string
) {
return getStripe().customers.create({
email,
metadata: {
businessId,
},
});
}

async createSubscription(
customerId: string,
priceId: string
) {
return getStripe().subscriptions.create({
customer: customerId,
items: [
{
price: priceId,
},
],
payment_behavior:
"default_incomplete",
expand: [
"latest_invoice.payment_intent",
],
});
}

async getSubscription(
subscriptionId: string
) {
return getStripe().subscriptions.retrieve(
subscriptionId
);
}

async cancelSubscription(
subscriptionId: string
) {
return getStripe().subscriptions.cancel(
subscriptionId
);
}
}
