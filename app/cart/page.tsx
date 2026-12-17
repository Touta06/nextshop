import Link from "next/link";

import { CartItemControls } from "../../src/components/cart/CartItemControls";
import { ShopHeader } from "../../src/components/layout/ShopHeader";
import { requireUser } from "../../src/lib/dal";
import { formatPrice } from "../../src/lib/format";
import { prisma } from "../../src/lib/prisma";

export const instant = false;

export default async function CartPage() {
  const user = await requireUser();

  const cart = await prisma.cart.findUnique({
    where: { userId: user.id },
    include: { items: { include: { product: true }, orderBy: { id: "asc" } } },
  });

  const items = cart?.items ?? [];
  const totalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0,
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-10">
        <ShopHeader
          title="Mon panier"
          subtitle="Vérifie tes articles avant de commander."
          name={user.name}
          email={user.email}
        />

        {items.length === 0 ? (
          <section className="rounded-2xl border border-border bg-surface p-12 text-center shadow-sm">
            <p className="text-5xl">🛒</p>
            <p className="mt-4 text-muted-foreground">Ton panier est vide.</p>
            <Link
              href="/products"
              className="mt-6 inline-block rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-85"
            >
              Voir les produits
            </Link>
          </section>
        ) : (
          <>
            <ul className="flex flex-col gap-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm transition-shadow hover:shadow-lg"
                >
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                    {item.product.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="font-semibold hover:underline"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(item.product.priceCents)} l&apos;unité
                    </p>
                    <p className="mt-1 font-semibold">
                      {formatPrice(item.product.priceCents * item.quantity)}
                    </p>
                  </div>
                  <CartItemControls itemId={item.id} quantity={item.quantity} />
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-6 shadow-lg">
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-3xl font-semibold">
                  {formatPrice(totalCents)}
                </p>
              </div>
              <Link
                href="/checkout"
                className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                Commander →
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
