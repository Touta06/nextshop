import Link from "next/link";

import { DashboardShell } from "../../../src/components/layout/DashboardShell";
import { requireRole } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";

export const instant = false;

const STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  PAID: "Payée",
  SHIPPED: "Expédiée",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};

function formatPrice(cents: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function ModeratorOrdersPage() {
  const user = await requireRole(["MODERATOR", "ADMIN"]);

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      items: {
        include: { product: { select: { name: true } } },
      },
    },
  });

  return (
    <DashboardShell
      user={user}
      title="Orders"
      description="View customer orders."
    >
      <div className="flex">
        <Link
          href="/moderator"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Retour au tableau de bord
        </Link>
      </div>

      {orders.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground shadow-sm">
          Aucune commande pour le moment.
        </p>
      ) : (
        <section className="flex flex-col gap-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-xl border border-border bg-surface p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{order.user.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.user.email}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    {formatPrice(order.totalCents)}
                  </p>
                  <span className="mt-1 inline-block rounded-full border border-border px-3 py-1 text-xs">
                    {STATUS_LABELS[order.status] ?? order.status}
                  </span>
                </div>
              </div>

              <ul className="mt-4 flex flex-col gap-1 border-t border-border pt-4 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4">
                    <span>
                      {item.quantity} × {item.product.name}
                    </span>
                    <span className="text-muted-foreground">
                      {formatPrice(item.unitPriceCents * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-xs text-muted-foreground">
                Adresse : {order.address}
              </p>
            </article>
          ))}
        </section>
      )}
    </DashboardShell>
  );
}
