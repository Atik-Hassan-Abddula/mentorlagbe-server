import {
  requireStripe,
  requireStripePrice,
  type StripePrices,
} from "../../config/stripe.js";
import { NotImplementedError } from "../../utils/AppError.js";
import { paymentsCollection } from "./payments.model.js";

export const paymentsService = {
  /**
   * Real Stripe Checkout helper. Domain code (not yet written) decides when a
   * payment is allowed and which price to use.
   */
  async createCheckoutSession(input: {
    userId: string;
    priceId: keyof StripePrices;
    successUrl: string;
    cancelUrl: string;
  }) {
    const stripe = requireStripe();
    const price = requireStripePrice(input.priceId);

    return stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price, quantity: 1 }],
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      metadata: { userId: input.userId },
    });
  },

  async create(_input: unknown): Promise<never> {
    void paymentsCollection;
    throw new NotImplementedError("Payment creation");
  },

  async list(_input: unknown): Promise<never> {
    throw new NotImplementedError("Payment listing");
  },

  async markPaid(_eventId: string): Promise<never> {
    throw new NotImplementedError("Payment webhook persistence");
  },
};
