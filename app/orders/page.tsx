import Link from "next/link";
import { redirect } from "next/navigation";
import { getCartCount } from "../../src/lib/cart";
import { AnimatedBackdrop } from "../../src/components/home/AnimatedBackdrop";
import { Reveal } from "../../src/components/home/Reveal";
import { AccountNavbar } from "../../src/components/layout/AccountNavbar";
import { getSession } from "../../src/lib/dal";
import { prisma } from "../../src/lib/prisma";

export const instant = false;

const STATUS: Record<string, { label: string; style: string }> = {
  PENDING: { label: "En attente", style: "bg-amber-100 text-amber-800" },
  PAID: { label: "Payée", style: "bg-emerald-100 text-emerald-800" },
  SHIPPED: { label: "Expédiée", style: "bg-blue-100 text-blue-800" },
  DELIVERED: { label: "Livrée", style: "bg-violet-100 text-violet-800" },
  CANCELLED: { label: "Annulée", style: "bg-red-100 text-red-800" },
};

const money = (cents: number) => `${(cents / 100).toFixed(2)} TND`;

export default async function OrdersPage() {
  const user = await getSession();
  const cartCount = await getCartCount(user?.id);
  if (!user) redirect("/login?next=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-background text-foreground">
      <AccountNavbar
        name={user.name}
        email={user.email}
        cartCount={cartCount}
      />

      <AnimatedBackdrop className="min-h-screen">
        <div className="relative z-10 mx-auto w-full max-w-4xl px-6 py-10 sm:py-14">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Mes <span className="shimmer-text">commandes</span>
          </h1>

          {orders.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-border bg-surface/80 p-10 text-center shadow-lg backdrop-blur-md">
              <p className="text-muted-foreground">
                Vous n&apos;avez pas encore de commande.
              </p>
              <Link
                href="/products"
                className="mt-6 inline-block rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
              >
                Voir la boutique
              </Link>
            </div>
          ) : (
            <div className="mt-10 space-y-6">
              {orders.map((order, index) => {
                const status = STATUS[order.status] ?? STATUS.PENDING;

                return (
                  <Reveal key={order.id} delay={Math.min(index, 3) * 100}>
                    <article className="rounded-2xl border border-border bg-surface/80 p-6 shadow-lg backdrop-blur-md transition-all hover:-translate-y-1 hover:shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="font-semibold">
                            Commande #{order.id.slice(-6).toUpperCase()}
                          </h2>
                          <p className="text-sm text-muted-foreground">
                            {order.createdAt.toLocaleDateString("fr-FR")}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${status.style}`}
                        >
                          {status.label}
                        </span>
                      </div>

                      <ul className="mt-5 divide-y divide-border">
                        {order.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center gap-4 py-3"
                          >
                            {item.product.imageUrl && (
                              <img
                                src={item.product.imageUrl}
                                alt={item.product.name}
                                className="h-14 w-14 rounded-lg object-cover"
                              />
                            )}
                            <div className="flex-1">
                              <p className="font-medium">{item.product.name}</p>
                              <p className="text-sm text-muted-foreground">
                                Quantité : {item.quantity}
                              </p>
                            </div>
                            <p className="text-sm font-medium">
                              {money(item.unitPriceCents * item.quantity)}
                            </p>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-border pt-4">
                        <p className="text-sm text-muted-foreground">
                          Livraison : {order.address}
                        </p>
                        <p className="text-lg font-semibold">
                          Total : {money(order.totalCents)}
                        </p>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </AnimatedBackdrop>
    </main>
  );
}
