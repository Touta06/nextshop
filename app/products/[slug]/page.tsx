import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCartButton } from "../../../src/components/products/AddToCartButton";

import { AnimatedBackdrop } from "../../../src/components/home/AnimatedBackdrop";
import { Reveal } from "../../../src/components/home/Reveal";
import { prisma } from "../../../src/lib/prisma";

export const instant = false;

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await prisma.product.findFirst({
    where: { slug, isPublished: true },
    include: { category: { select: { name: true } } },
  });

  if (!product) notFound();

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="relative z-10 border-b border-border">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            NextShop
          </Link>
          <Link
            href="/products"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← Tous les produits
          </Link>
        </div>
      </header>

      <AnimatedBackdrop className="flex-1">
        <section className="relative mx-auto w-full max-w-4xl px-6 py-20 sm:py-28">
          <Reveal>
            <div className="rounded-2xl border border-border bg-surface/80 p-8 shadow-lg backdrop-blur-md sm:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {product.category.name}
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                <span className="shimmer-text">{product.name}</span>
              </h1>
              <p className="mt-6 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {product.description}
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <span className="text-3xl font-semibold tracking-tight">
                  {(product.priceCents / 100).toFixed(2)} TND
                </span>
                <AddToCartButton
                  productId={product.id}
                  disabled={product.stock < 1}
                />
              </div>
            </div>
          </Reveal>
        </section>
      </AnimatedBackdrop>
    </main>
  );
}
