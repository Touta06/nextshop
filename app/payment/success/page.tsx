import Link from "next/link";

import { DashboardShell } from "../../../src/components/layout/DashboardShell";
import { requireUser } from "../../../src/lib/dal";
import { syncOrderPayment } from "../../../src/lib/orders";
import { prisma } from "../../../src/lib/prisma";

export const instant = false;

type PageProps = {
  searchParams: Promise<{ session_id?: string }>;
};

export default async function PaymentSuccessPage({ searchParams }: PageProps) {
  const user = await requireUser();
  const { session_id: sessionId } = await searchParams;

  let status: string | null = null;

  if (sessionId) {
    const order = await prisma.order.findUnique({
      where: { paymentRef: sessionId },
    });

    if (order && order.userId === user.id) {
      status = await syncOrderPayment(sessionId);
    }
  }

  const paid = status === "PAID";

  return (
    <DashboardShell
      user={user}
      title={paid ? "Paiement confirmé" : "Paiement en cours de vérification"}
      description={
        paid
          ? "Merci pour ta commande."
          : "Nous attendons la confirmation de Stripe."
      }
    >
      <section className="rounded-xl border border-border bg-surface p-8 text-center shadow-sm">
        <p className="text-muted-foreground">
          {paid
            ? "Ta commande est payée. Tu peux suivre son statut dans tes commandes."
            : "Si tu as bien payé, actualise la page dans quelques instants ou consulte tes commandes."}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className="inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-85"
          >
            Continuer mes achats
          </Link>
          <Link
            href="/orders"
            className="inline-flex rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium hover:bg-muted"
          >
            Mes commandes
          </Link>
        </div>
      </section>
    </DashboardShell>
  );
}
