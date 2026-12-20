import "server-only";

import { connection } from "next/server";
import { prisma } from "./prisma";
import { getStripe } from "./stripe";

// Annule une commande en attente et remet le stock
export async function cancelPendingOrder(orderId: string) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) return;

    const updated = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: { status: "CANCELLED" },
    });

    if (updated.count === 0) return;

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }
  });
}

// Vérifie l'état du paiement auprès de Stripe (jamais depuis le navigateur)
export async function syncOrderPayment(sessionId: string) {
  // Toujours au moment de la requête, jamais pendant le prerender
  await connection();

  const order = await prisma.order.findUnique({
    where: { paymentRef: sessionId },
    include: { items: true },
  });

  if (!order) return null;
  if (order.status !== "PENDING") return order.status;

  const session = await getStripe().checkout.sessions.retrieve(sessionId);

  if (session.payment_status === "paid") {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: order.id, status: "PENDING" },
        data: { status: "PAID", paidAt: new Date() },
      });

      if (updated.count > 0) {
        await tx.cartItem.deleteMany({
          where: {
            cart: { userId: order.userId },
            productId: { in: order.items.map((item) => item.productId) },
          },
        });
      }
    });

    return "PAID";
  }

  if (session.status === "expired") {
    await cancelPendingOrder(order.id);
    return "CANCELLED";
  }

  return "PENDING";
}