import "server-only";

import Stripe from "stripe";

export const CURRENCY = (process.env.STRIPE_CURRENCY ?? "eur").toLowerCase();

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;

  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is missing.");
  }

  return new Stripe(key);
}

// Tes prix sont en "cents". Le TND a 3 décimales : 1 cent = 10 millimes.
export function toStripeAmount(cents: number) {
  return CURRENCY === "tnd" ? cents * 10 : cents;
}
