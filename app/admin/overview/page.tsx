import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountNavbar } from "../../../src/components/layout/AccountNavbar";
import { getCartCount } from "../../../src/lib/cart";
import { getSession } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";

export const instant = false;

const money = (cents: number) => `${(cents / 100).toFixed(2)} TND`;

export default async function AdminOverviewPage() {
  const user = await getSession();
  if (!user) redirect("/login?next=/admin/overview");
  if (user.role !== "ADMIN") redirect("/forbidden");

  const cartCount = await getCartCount(user.id);

  const [users, orders, products, revenue, recent] = await Promise.all([
    prisma.user.count(),
    prisma.order.count(),
    prisma.product.count(),
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      _sum: { totalCents: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const stats = [
    { label: "Utilisateurs", value: String(users) },
    { label: "Commandes", value: String(orders) },
    { label: "Produits", value: String(products) },
    { label: "Revenu", value: money(revenue._sum.totalCents ?? 0) },
  ];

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
          Vue d&apos;ensemble
        </h1>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-surface p-5 shadow-sm"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </p>
              <p className="mt-2 text-2xl font-semibold">{stat.value}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-lg font-semibold">Dernières commandes</h2>
        <div className="mt-3 overflow-hidden rounded-xl border border-border bg-surface">
          {recent.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">
              Aucune commande.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Commande</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((order) => (
                  <tr key={order.id} className="border-t border-border">
                    <td className="px-4 py-3 font-mono text-xs">
                      #{order.id.slice(-8)}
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
