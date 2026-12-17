import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountNavbar } from "../../../src/components/layout/AccountNavbar";
import { getCartCount } from "../../../src/lib/cart";
import { getSession } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";

export const instant = false;

const money = (cents: number) => `${(cents / 100).toFixed(2)} TND`;

export default async function AdminProductsPage() {
  const user = await getSession();
  if (!user) redirect("/login?next=/admin/products");
  if (user.role !== "ADMIN") redirect("/forbidden");

  const cartCount = await getCartCount(user.id);

  const products = await prisma.product.findMany({
    include: { category: { select: { name: true } } },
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
          Catalogue
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {products.length} produit{products.length > 1 ? "s" : ""}.
        </p>

        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Produit</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3 text-right">Prix</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3">Publié</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{product.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {product.category.name}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {money(product.priceCents)}
                  </td>
                  <td className="px-4 py-3 text-right">{product.stock}</td>
                  <td className="px-4 py-3">
                    {product.isPublished ? "Oui" : "Non"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
