import Link from "next/link";

import { AnimatedBackdrop } from "../../src/components/home/AnimatedBackdrop";
import { Reveal } from "../../src/components/home/Reveal";
import { TiltCard } from "../../src/components/home/TiltCard";
import { AccountNavbar } from "../../src/components/layout/AccountNavbar";
import { ProductCard } from "../../src/components/products/ProductCard";
import { getCartCount } from "../../src/lib/cart";
import { getSession } from "../../src/lib/dal";
import { prisma } from "../../src/lib/prisma";

export const instant = false;

export default async function ProductsPage() {
  const [viewer, products] = await Promise.all([
    getSession(),
    prisma.product.findMany({
      where: { isPublished: true },
      include: { category: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const cartCount = await getCartCount(viewer?.id);

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground">
      {viewer ? (
        <AccountNavbar
          name={viewer.name}
          email={viewer.email}
          cartCount={cartCount}
        />
      ) : (
        <header className="relative z-10 border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              NextShop
            </Link>
            <nav className="flex items-center gap-3 text-sm sm:gap-5">
              <Link
                href="/login"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                Connexion
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground transition-opacity hover:opacity-85"
              >
                Créer un compte
              </Link>
            </nav>
          </div>
        </header>
      )}

      <AnimatedBackdrop>
        <section className="relative mx-auto w-full max-w-6xl px-6 py-20 sm:py-28">
          <p
            className="fade-up mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
            style={{ animationDelay: "100ms" }}
          >
            Catalogue
          </p>
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            <span
              className="word-in mr-[0.25em]"
              style={{ animationDelay: "300ms" }}
            >
              Tous
            </span>
            <span
              className="word-in mr-[0.25em]"
              style={{ animationDelay: "410ms" }}
            >
              nos
            </span>
            <span className="shimmer-text" style={{ animationDelay: "520ms" }}>
              produits
            </span>
          </h1>
          <p
            className="fade-up mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg"
            style={{ animationDelay: "800ms" }}
          >
            {products.length} article{products.length > 1 ? "s" : ""} disponible
            {products.length > 1 ? "s" : ""}.
          </p>
        </section>
      </AnimatedBackdrop>

      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        {products.length === 0 ? (
          <p className="text-muted-foreground">Aucun produit pour le moment.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 120}>
                <TiltCard>
                  <ProductCard product={product} />
                </TiltCard>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
