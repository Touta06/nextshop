import Link from "next/link";

import { DashboardShell } from "../../../src/components/layout/DashboardShell";
import { requireRole } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";
import { updateProduct } from "./actions";

export const instant = false;

export default async function ModeratorCatalogPage() {
  const user = await requireRole(["MODERATOR", "ADMIN"]);

  const products = await prisma.product.findMany({
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
    include: { category: { select: { name: true } } },
  });

  return (
    <DashboardShell
      user={user}
      title="Catalog"
      description="Manage products and categories."
    >
      <div className="flex">
        <Link
          href="/moderator"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Retour au tableau de bord
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground shadow-sm">
          Aucun produit pour le moment.
        </p>
      ) : (
        <section className="flex flex-col gap-4">
          {products.map((product) => (
            <form
              key={product.id}
              action={updateProduct}
              className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm"
            >
              <input type="hidden" name="id" value={product.id} />

              <div className="min-w-48 flex-1">
                <p className="font-semibold">{product.name}</p>
                <p className="text-sm text-muted-foreground">
                  {product.category.name}
                </p>
              </div>

              <label className="flex flex-col gap-1 text-sm">
                Prix (TND)
                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  defaultValue={(product.priceCents / 100).toFixed(2)}
                  className="w-28 rounded-lg border border-border bg-background px-3 py-2"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                Stock
                <input
                  type="number"
                  name="stock"
                  min="0"
                  step="1"
                  defaultValue={product.stock}
                  className="w-24 rounded-lg border border-border bg-background px-3 py-2"
                />
              </label>

              <label className="flex items-center gap-2 pb-2 text-sm">
                <input
                  type="checkbox"
                  name="isPublished"
                  defaultChecked={product.isPublished}
                />
                Publié
              </label>

              <button
                type="submit"
                className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
              >
                Enregistrer
              </button>
            </form>
          ))}
        </section>
      )}
    </DashboardShell>
  );
}
