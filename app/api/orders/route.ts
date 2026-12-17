import { NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "../../../src/lib/dal";
import { cancelPendingOrder } from "../../../src/lib/orders";
import { prisma } from "../../../src/lib/prisma";
import { CURRENCY, getStripe, toStripeAmount } from "../../../src/lib/stripe";

const orderSchema = z.object({
  address: z.string().trim().min(10, "Adresse trop courte.").max(300),
});

class OrderError extends Error {
  status: number;

  constructor(message: string, status = 409) {
    super(message);
    this.status = status;
  }
}

export async function POST(request: Request) {
  const user = await getSession();

  if (!user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = orderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Adresse invalide." },
      { status: 422 },
    );
  }

  // Évite de bloquer du stock avec d'anciennes commandes non payées
  const stale = await prisma.order.findMany({
    where: { userId: user.id, status: "PENDING" },
    select: { id: true, paymentRef: true },
  });

  for (const old of stale) {
    if (old.paymentRef) {
      await getStripe()
        .checkout.sessions.expire(old.paymentRef)
        .catch(() => {});
    }

    await cancelPendingOrder(old.id);
  }

  let order;

  try {
    order = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId: user.id },
        include: { items: { include: { product: true } } },
      });

      if (!cart || cart.items.length === 0) {
        throw new OrderError("Ton panier est vide.", 400);
      }

      let totalCents = 0;

      for (const item of cart.items) {
        if (!item.product.isPublished) {
          throw new OrderError(`${item.product.name} n'est plus disponible.`);
        }

        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });

        if (updated.count === 0) {
          throw new OrderError(`Stock insuffisant pour ${item.product.name}.`);
        }

        totalCents += item.product.priceCents * item.quantity;
      }

      return tx.order.create({
        data: {
          userId: user.id,
          address: parsed.data.address,
          totalCents,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPriceCents: item.product.priceCents,
            })),
          },
        },
        include: {
          items: { include: { product: { select: { name: true } } } },
        },
      });
    });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }

    throw error;
  }

  try {
    const appUrl = process.env.APP_URL ?? "http://localhost:3000";

    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      client_reference_id: order.id,
      metadata: { orderId: order.id },
      line_items: order.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: CURRENCY,
          unit_amount: toStripeAmount(item.unitPriceCents),
          product_data: { name: item.product.name },
        },
      })),
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${appUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/payment/failure?session_id={CHECKOUT_SESSION_ID}`,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { paymentRef: session.id },
    });

    return NextResponse.json({ payUrl: session.url }, { status: 201 });
  } catch (error) {
    console.error(error);
    await cancelPendingOrder(order.id);

    return NextResponse.json(
      { error: "Le paiement est indisponible, réessaie plus tard." },
      { status: 502 },
    );
  }
}
