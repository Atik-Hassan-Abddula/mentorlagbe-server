
import {
  requireStripe,
  requireStripePrice,
  type StripePrices,
} from "../../config/stripe.js";
import { NotImplementedError } from "../../utils/AppError.js";
import { usersCollection } from "../users/users.model.js";
import { paymentsCollection } from "./payments.model.js";

export const paymentsService = {
  /**
   * Real Stripe Checkout helper.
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
    throw new NotImplementedError("Payment creation");
  },

  /**
   * List all payments with their associated user information.
   * This method is intended for Admin access only.
   */
  async list() {
    const payments = await paymentsCollection()
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const userIds = payments.map((payment) => payment.userId);

    const users = await usersCollection()
      .find(
        { _id: { $in: userIds } },
        { projection: { name: 1, email: 1 } },
      )
      .toArray();

    const userMap = new Map(
      users.map((user) => [
        user._id.toString(),
        {
          name: user.name,
          email: user.email,
        },
      ]),
    );

    return payments.map((payment) => ({
      id: payment._id.toString(),
      userId: payment.userId.toString(),
      user: userMap.get(payment.userId.toString()) ?? null,
      tuitionId: payment.tuitionId?.toString() ?? null,
      provider: payment.provider,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    }));
  },

  async markPaid(_eventId: string): Promise<never> {
    throw new NotImplementedError("Payment webhook persistence");
  },
};
