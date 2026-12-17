import { redirect } from "next/navigation";

import { CheckoutForm } from "../../src/components/checkout/CheckoutForm";
import { DashboardShell } from "../../src/components/layout/DashboardShell";
import { requireUser } from "../../src/lib/dal";
import { formatPrice } from "../../src/lib/format";
import { prisma } from "../../src/lib/prisma";

export const instant = false;

export default async function CheckoutPage() {
  const user = await requireUser();

  const cart = await prisma.cart.findUnique({
    where: { userId: user.id },
    include: { items: { include: { product: true }, orderBy: { id: "asc" } } },
  });

  const items = cart?.items ?? [];

  if (items.length === 0) {
    redirect("/cart");
  }

  const totalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0,
  );

  return (
    <DashboardShell
      user={user}
      title="Commande"
      description="Vérifie ton récapitulatif et indique ton adresse."
    >
      <section className="grid gap-5 md:grid-cols-2">
        <article className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <h2 className="font-semibold">Récapitulatif</h2>
          <ul className="mt-4 flex flex-col gap-3 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <span>
                  {item.product.name} × {item.quantity}
                </span>
                <span className="font-medium">
                  {formatPrice(item.product.priceCents * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex justify-between border-t border-border pt-4 text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(totalCents)}</span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Paiement sécurisé par carte.
          </p>
        </article>

        <article className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <CheckoutForm />
        </article>
      </section>
    </DashboardShell>
  );
}
