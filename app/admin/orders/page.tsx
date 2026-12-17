import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountNavbar } from "../../../src/components/layout/AccountNavbar";
import { getSession } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";
import { getCartCount } from "@/src/lib/cart";

const money = (cents: number) => `${(cents / 100).toFixed(2)} TND`;
export const instant = false;

export default async function AdminOrdersPage() {
  const user = await getSession();
  const cartCount = await getCartCount(user?.id);
  if (!user) redirect("/login?next=/admin/orders");
  if (user.role !== "ADMIN") redirect("/forbidden");

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-background text-foreground">
      <AccountNavbar
        name={user.name}
        email={user.email}
        cartCount={cartCount}
      />

      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <Link
          href="/admin"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Retour au dashboard
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Commandes
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {orders.length} commande{orders.length > 1 ? "s" : ""} au total.
        </p>

        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-surface">
          {orders.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">
              Aucune commande.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Commande</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t border-border">
                    <td className="px-4 py-3 font-mono text-xs">
                      #{order.id.slice(-8)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {order.createdAt.toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-4 py-3">{order.status}</td>
                    <td className="px-4 py-3 text-right font-medium">
                      {money(order.totalCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
