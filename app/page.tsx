import Link from "next/link";
import { getCartCount } from "../src/lib/cart";
import { SiteHeader } from "../src/components/layout/SiteHeader";
import { getSession } from "../src/lib/dal";
import { HeroSpotlight } from "../src/components/home/HeroSpotlight";
import { Reveal } from "../src/components/home/Reveal";
import { TiltCard } from "../src/components/home/TiltCard";
import { ProductCard } from "../src/components/products/ProductCard";
import { prisma } from "../src/lib/prisma";

export const instant = false;

const TITLE_WORDS = [
  { text: "A", accent: false },
  { text: "little", accent: false },
  { text: "more", accent: false },
  { text: "thoughtful.", accent: false },
  { text: "A", accent: false },
  { text: "lot", accent: false },
  { text: "more", accent: true },
  { text: "useful.", accent: true },
];

export default async function Home() {
  const user = await getSession();
  const cartCount = await getCartCount(user?.id);

  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: { isPublished: true },
      include: { category: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const marqueeNames = Array.from({ length: 6 }, () =>
    categories.map((category) => category.name),
  ).flat();

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader user={user} cartCount={cartCount} />

      <HeroSpotlight>
        <div className="hero-blob hero-blob-a" />
        <div className="hero-blob hero-blob-b" />
        <div className="hero-blob hero-blob-c" />

        <section className="relative mx-auto w-full max-w-6xl px-6 py-24 sm:py-32">
          <div className="max-w-3xl">
            <p
              className="fade-up mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
              style={{ animationDelay: "100ms" }}
            >
              Everyday essentials
            </p>

            <h1
              className="max-w-2xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl"
              style={{ perspective: "800px" }}
            >
              {TITLE_WORDS.map((word, index) => (
                <span
                  key={index}
                  className={`mr-[0.25em] ${word.accent ? "shimmer-text" : "word-in"}`}
                  style={{ animationDelay: `${300 + index * 110}ms` }}
                >
                  {word.text}
                </span>
              ))}
            </h1>

            <p
              className="fade-up mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8"
              style={{ animationDelay: "1400ms" }}
            >
              Discover useful products for work, home, and life outdoors.
            </p>

            <div
              className="fade-up mt-10 flex flex-wrap gap-3"
              style={{ animationDelay: "1700ms" }}
            >
              <Link
                href="/products"
                className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-all hover:-translate-y-0.5 hover:opacity-90 hover:shadow-lg"
              >
                Browse products
              </Link>
              {!user && (
                <Link
                  href="/register"
                  className="rounded-lg border border-border bg-surface px-5 py-3 text-sm font-medium transition-all hover:-translate-y-0.5 hover:bg-muted hover:shadow-lg"
                >
                  Join NextShop
                </Link>
              )}
            </div>
          </div>
        </section>
      </HeroSpotlight>

      {marqueeNames.length > 0 && (
        <div className="marquee overflow-hidden border-y border-border bg-surface py-4">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {marqueeNames.map((name, index) => (
                  <span
                    key={`${copy}-${index}`}
                    className="flex items-center text-sm font-semibold uppercase tracking-[0.25em] text-muted-foreground"
                  >
                    <span className="px-8">{name}</span>
                    <span className="text-primary">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">
                Nos produits
              </h2>
              {!user && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Connectez-vous pour voir le détail d&apos;un produit et
                  commander.
                </p>
              )}
            </div>
            <Link
              href="/products"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Voir tout →
            </Link>
          </div>
        </Reveal>

        {products.length === 0 ? (
          <p className="mt-12 text-muted-foreground">
            Aucun produit pour le moment.
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
