import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCartCount } from "../../src/lib/cart";
import { AnimatedBackdrop } from "../../src/components/home/AnimatedBackdrop";
import { Reveal } from "../../src/components/home/Reveal";
import { TiltCard } from "../../src/components/home/TiltCard";
import { AccountNavbar } from "../../src/components/layout/AccountNavbar";
import { getSession } from "../../src/lib/dal";
import { prisma } from "../../src/lib/prisma";

export const instant = false;

const icon = (children: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    className="h-6 w-6"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

const SECTIONS = [
  {
    title: "Review queue",
    text: "Review and moderate customer product reviews.",
    href: "/moderator/reviews",
    gradient: "from-violet-600 to-blue-500",
    icon: icon(
      <>
        <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z" />
      </>,
    ),
  },
  {
    title: "Catalog",
    text: "Manage products and categories.",
    href: "/moderator/catalog",
    gradient: "from-amber-400 to-pink-500",
    icon: icon(
      <>
        <path d="M21 8l-9-5-9 5 9 5 9-5z" />
        <path d="M3 8v8l9 5 9-5V8M12 13v8" />
      </>,
    ),
  },
  {
    title: "Orders",
    text: "View customer orders.",
    href: "/moderator/orders",
    gradient: "from-emerald-400 to-teal-500",
    icon: icon(
      <>
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
        <path d="M9 8h6M9 12h6" />
      </>,
    ),
  },
];

export default async function ModeratorPage() {
  const user = await getSession();
  const cartCount = await getCartCount(user?.id);
  if (!user) redirect("/login?next=/moderator");
  if (user.role !== "MODERATOR" && user.role !== "ADMIN") {
    redirect("/forbidden");
  }

  const [pending, products, orders] = await Promise.all([
    prisma.review.count({ where: { status: "PENDING" } }),
    prisma.product.count(),
    prisma.order.count(),
  ]);

  const stats = [
    {
      label: "Avis en attente",
      value: String(pending),
      highlight: pending > 0,
    },
    { label: "Produits", value: String(products), highlight: false },
    { label: "Commandes", value: String(orders), highlight: false },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <AccountNavbar
        name={user.name}
        email={user.email}
        cartCount={cartCount}
      />

      <AnimatedBackdrop className="min-h-screen">
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-10 sm:py-14">
          {/* En-tête */}
          <section
            className="fade-up overflow-hidden rounded-2xl border border-border bg-surface/80 px-6 py-8 shadow-lg backdrop-blur-md sm:px-8 sm:py-10"
            style={{ animationDelay: "100ms" }}
          >
            <p
              className="fade-up mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
              style={{ animationDelay: "200ms" }}
            >
              Modération
            </p>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              <span
                className="word-in mr-[0.25em]"
                style={{ animationDelay: "300ms" }}
              >
                Moderator
              </span>
              <span
                className="shimmer-text"
                style={{ animationDelay: "410ms" }}
              >
                dashboard
              </span>
            </h1>
            <p
              className="fade-up mt-3 text-sm text-muted-foreground"
              style={{ animationDelay: "700ms" }}
            >
              Tools for keeping the NextShop catalog up to date.
            </p>
          </section>

          {/* Statistiques */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 100}>
                <div className="rounded-xl border border-border bg-surface/80 p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-2 flex items-center gap-3 text-3xl font-semibold tracking-tight">
                    {stat.value}
                    {stat.highlight && (
                      <span className="relative flex h-3 w-3">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                        <span className="relative inline-flex h-3 w-3 rounded-full bg-amber-500" />
                      </span>
                    )}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Sections */}
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {SECTIONS.map((section, index) => (
              <Reveal key={section.title} delay={index * 120}>
                <TiltCard>
                  <Link
                    href={section.href}
                    className="group relative block h-full overflow-hidden rounded-2xl border border-border bg-surface/80 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-xl"
                  >
                    <span
                      className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${section.gradient} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25`}
                    />

                    <div className="relative">
                      <span
                        className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${section.gradient} text-white shadow-lg shadow-black/10 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110`}
                      >
                        {section.icon}
                      </span>

                      <div className="mt-5 flex items-center justify-between gap-4">
                        <h2 className="text-lg font-semibold tracking-tight">
                          {section.title}
                        </h2>
                        <span className="text-primary transition-transform duration-300 group-hover:translate-x-1.5">
                          →
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {section.text}
                      </p>
                    </div>

                    <span
                      className={`absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r ${section.gradient} transition-all duration-500 group-hover:w-full`}
                    />
                  </Link>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </AnimatedBackdrop>
    </main>
  );
}
