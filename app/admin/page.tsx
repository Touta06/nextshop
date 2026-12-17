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
    title: "Store overview",
    text: "Monitor users, orders, and store revenue.",
    href: "/admin/overview",
    gradient: "from-violet-600 to-blue-500",
    glow: "group-hover:shadow-violet-500/30",
    icon: icon(
      <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </>,
    ),
  },
  {
    title: "Users",
    text: "Manage accounts and user roles.",
    href: "/admin/users",
    gradient: "from-blue-500 to-cyan-400",
    glow: "group-hover:shadow-blue-500/30",
    icon: icon(
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20a6.5 6.5 0 0113 0" />
        <path d="M16 4.5a3.5 3.5 0 010 7M18 14.5a6.5 6.5 0 013.5 5.5" />
      </>,
    ),
  },
  {
    title: "Catalog",
    text: "Manage products, prices, stock, and publication.",
    href: "/admin/products",
    gradient: "from-amber-400 to-pink-500",
    glow: "group-hover:shadow-pink-500/30",
    icon: icon(
      <>
        <path d="M21 8l-9-5-9 5 9 5 9-5z" />
        <path d="M3 8v8l9 5 9-5V8M12 13v8" />
      </>,
    ),
  },
  {
    title: "Orders",
    text: "Review all customer orders.",
    href: "/admin/orders",
    gradient: "from-emerald-400 to-teal-500",
    glow: "group-hover:shadow-emerald-500/30",
    icon: icon(
      <>
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
        <path d="M9 8h6M9 12h6" />
      </>,
    ),
  },
];

const money = (cents: number) => `${(cents / 100).toFixed(2)} TND`;

export default async function AdminPage() {
  const user = await getSession();
  const cartCount = await getCartCount(user?.id);
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/forbidden");

  const [users, orders, products, revenue] = await Promise.all([
    prisma.user.count(),
    prisma.order.count(),
    prisma.product.count(),
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      _sum: { totalCents: true },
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
              Administration
            </p>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              <span
                className="word-in mr-[0.25em]"
                style={{ animationDelay: "300ms" }}
              >
                Admin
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
              Manage the NextShop store.
            </p>
          </section>

          {/* Statistiques */}
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 100}>
                <div className="rounded-xl border border-border bg-surface/80 p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                    {stat.value}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Sections */}
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {SECTIONS.map((section, index) => (
              <Reveal key={section.title} delay={index * 120}>
                <TiltCard>
                  <Link
                    href={section.href}
                    className="group relative block h-full overflow-hidden rounded-2xl border border-border bg-surface/80 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-xl sm:p-7"
                  >
                    {/* Halo coloré au survol */}
                    <span
                      className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${section.gradient} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25`}
                    />

                    <div className="relative flex items-start gap-5">
                      <span
                        className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${section.gradient} text-white shadow-lg shadow-black/10 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 ${section.glow}`}
                      >
                        {section.icon}
                      </span>

                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-4">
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
                    </div>

                    {/* Barre qui se remplit au survol */}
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
