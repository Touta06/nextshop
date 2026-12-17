import Link from "next/link";
import { redirect } from "next/navigation";

import { AnimatedBackdrop } from "../../src/components/home/AnimatedBackdrop";
import { Reveal } from "../../src/components/home/Reveal";
import { TiltCard } from "../../src/components/home/TiltCard";
import { AnimatedNavLinks } from "../../src/components/layout/AnimatedNavLinks";
import { LogoutButton } from "../../src/components/forms/LogoutButton";
import { getSession } from "../../src/lib/dal";

export const instant = false;

const sections = [
  {
    id: "orders",
    title: "Orders",
    empty: "Your orders will appear here.",
    href: "/orders",
  },
  {
    id: "cart",
    title: "Cart",
    empty: "Your cart will appear here.",
    href: "/cart",
  },
  {
    id: "reviews",
    title: "My reviews",
    empty: "Your reviews will appear here.",
    href: "/reviews",
  },
];

export default async function AccountPage() {
  const user = await getSession();

  if (!user) redirect("/login?next=/account");

  const initials = (user.name ?? user.email ?? "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0].toUpperCase())
    .join("");

  return (
    <main className="min-h-screen bg-background text-foreground">
      <AnimatedBackdrop className="min-h-screen">
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-10 sm:py-16">
          {/* En-tête */}
          <section
            className="fade-up overflow-hidden rounded-2xl border border-border bg-surface/80 shadow-lg backdrop-blur-md"
            style={{ animationDelay: "100ms" }}
          >
            {/* Barre de navigation */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-3 sm:px-8">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                  N
                </span>
                <span className="text-sm font-semibold tracking-tight">
                  NextShop
                </span>
              </Link>

              <AnimatedNavLinks />

              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {initials}
                </span>
                <div className="hidden text-right text-sm leading-tight md:block">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <LogoutButton />
              </div>
            </div>

            {/* Titre */}
            <div className="px-6 py-8 sm:px-8 sm:py-10">
              <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
                <span
                  className="word-in mr-[0.25em]"
                  style={{ animationDelay: "300ms" }}
                >
                  Your
                </span>
                <span
                  className="shimmer-text"
                  style={{ animationDelay: "410ms" }}
                >
                  account
                </span>
              </h1>
              <p
                className="fade-up mt-3 text-sm text-muted-foreground"
                style={{ animationDelay: "700ms" }}
              >
                Your profile and shopping activity.
              </p>
            </div>
          </section>

          {/* Commandes / Panier / Avis */}
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {sections.map((section, index) => {
              const card = (
                <div
                  id={section.id}
                  className="h-full rounded-xl border border-border bg-surface/80 p-6 shadow-sm backdrop-blur-md transition-shadow hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-semibold">{section.title}</h2>
                    {section.href && <span className="text-primary">→</span>}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {section.empty}
                  </p>
                </div>
              );

              return (
                <Reveal key={section.id} delay={index * 120}>
                  <TiltCard>
                    {section.href ? (
                      <Link href={section.href} className="block h-full">
                        {card}
                      </Link>
                    ) : (
                      card
                    )}
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-8" delay={200}>
            <Link
              href="/products"
              className="inline-block rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-all hover:-translate-y-0.5 hover:opacity-90 hover:shadow-lg"
            >
              Continue shopping
            </Link>
          </Reveal>
        </div>
      </AnimatedBackdrop>
    </main>
  );
}
