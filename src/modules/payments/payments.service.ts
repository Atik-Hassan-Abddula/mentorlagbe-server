
import type Stripe from "stripe";
import { ObjectId } from "mongodb";
import {
  requireStripe,
  requireStripePrice,
} from "../../config/stripe.js";
import { NotImplementedError } from "../../utils/AppError.js";
import { usersCollection } from "../users/users.model.js";
import { usersService } from "../users/users.service.js";
import { paymentsCollection } from "./payments.model.js";

type SubscriptionRole = "student" | "tutor";

export const paymentsService = {
  /**
   * Create a monthly Stripe Subscription Checkout Session.
   */
  async createCheckoutSession(input: {
    userId: string;
    email: string;
    role: SubscriptionRole;
    successUrl: string;
    cancelUrl: string;
  }) {
    const stripe = requireStripe();
    const price = requireStripePrice(input.role);

    const metadata = {
      userId: input.userId,
      role: input.role,
      plan: "pro",
    };

    return stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price, quantity: 1 }],
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      client_reference_id: input.userId,
      customer_email: input.email,
      metadata,
      subscription_data: {
        metadata,
      },
    });
  },

  /**
   * Process Stripe subscription webhook events.
   */
  async processWebhookEvent(event: Stripe.Event): Promise<void> {
    if (
      event.type === "invoice.paid" ||
      event.type === "invoice.payment_failed"
    ) {
      const invoice = event.data.object as Stripe.Invoice;

      const subscriptionDetails =
        invoice.parent?.subscription_details;

      const metadata = subscriptionDetails?.metadata;
      const userId = metadata?.userId;
      const role = metadata?.role;

      if (
        !userId ||
        !ObjectId.isValid(userId) ||
        (role !== "student" && role !== "tutor")
      ) {
        return;
      }

      const subscription = subscriptionDetails?.subscription;

      const subscriptionId =
        typeof subscription === "string"
          ? subscription
          : subscription?.id ?? null;

      const customerId =
        typeof invoice.customer === "string"
          ? invoice.customer
          : invoice.customer?.id ?? null;

      const isPaid = event.type === "invoice.paid";
      const now = new Date();

      const paymentPlan =
        role === "student" ? "student_pro" : "tutor_pro";

      await paymentsCollection().updateOne(
        { stripeInvoiceId: invoice.id },
        {
          $setOnInsert: {
            _id: new ObjectId(),
            userId: new ObjectId(userId),
            provider: "stripe",
            stripeInvoiceId: invoice.id,
            createdAt: now,
          },
          $set: {
            stripeSubscriptionId: subscriptionId,
            stripeCustomerId: customerId,
            stripeEventId: event.id,
            plan: paymentPlan,
            amount: (
              isPaid ? invoice.amount_paid : invoice.amount_due
            ) / 100,
            currency: invoice.currency,
            status: isPaid ? "paid" : "failed",
            updatedAt: now,
          },
        },
        { upsert: true },
      );

      // Do not downgrade immediately on a failed renewal.
      // Stripe may retry the payment automatically.
      if (isPaid) {
        await usersService.updatePlan(userId, "pro");
      }

      return;
    }

    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      const userId = subscription.metadata.userId;

      if (userId && ObjectId.isValid(userId)) {
        await usersService.updatePlan(userId, "free");
      }
    }
  },

  async create(_input: unknown): Promise<never> {
    throw new NotImplementedError("Payment creation");
  },

  /**
   * List all payments with their associated user information.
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
      plan: payment.plan ?? null,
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
