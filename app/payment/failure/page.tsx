import Link from "next/link";

import { DashboardShell } from "../../../src/components/layout/DashboardShell";
import { requireUser } from "../../../src/lib/dal";
import { cancelPendingOrder, syncOrderPayment } from "../../../src/lib/orders";
import { prisma } from "../../../src/lib/prisma";
import { getStripe } from "../../../src/lib/stripe";

export const instant = false;

type PageProps = {
  searchParams: Promise<{ session_id?: string }>;
};

export default async function PaymentFailurePage({ searchParams }: PageProps) {
  const user = await requireUser();
  const { session_id: sessionId } = await searchParams;

  if (sessionId) {
    const order = await prisma.order.findUnique({
      where: { paymentRef: sessionId },
    });

    if (order && order.userId === user.id) {
      const status = await syncOrderPayment(sessionId);

      if (status === "PENDING") {
        // Ferme la session pour qu'elle ne puisse plus être payée après l'annulation
        await getStripe()
          .checkout.sessions.expire(sessionId)
          .catch(() => {});
        await cancelPendingOrder(order.id);
      }
    }
  }

  return (
    <DashboardShell
      user={user}
      title="Paiement annulé"
      description="Aucun montant n'a été débité."
    >
      <section className="rounded-xl border border-border bg-surface p-8 text-center shadow-sm">
        <p className="text-muted-foreground">
          Le paiement n&apos;a pas abouti. Ton panier est conservé, tu peux
          réessayer.
        </p>
        <Link
          href="/cart"
          className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-85"
        >
          Retour au panier
        </Link>
      </section>
    </DashboardShell>
  );
}
