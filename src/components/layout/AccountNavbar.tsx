"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { LogoutButton } from "../forms/LogoutButton";

type Props = {
  name?: string | null;
  email?: string | null;
  cartCount?: number;
};

const LINKS = [
  { href: "/products", label: "Boutique" },
  { href: "/cart", label: "Panier" },
  { href: "/orders", label: "Commandes" },
  { href: "/account", label: "Compte" },
];

function initials(name?: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function AccountNavbar({ name, email, cartCount = 0 }: Props) {
  const pathname = usePathname();

  return (
    <div className="sticky top-0 z-50 px-4 pt-4">
      <nav
        aria-label="Navigation principale"
        className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface/80 px-4 py-2.5 shadow-lg backdrop-blur-md"
      >
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            N
          </span>
          <span className="hidden text-sm font-semibold tracking-tight sm:block">
            NextShop
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {LINKS.map((l) => {
            const active =
              l.href === "/account"
                ? pathname === l.href
                : pathname.startsWith(l.href);

            return (
              <Link
                key={l.href}
                href={l.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {l.label}
                {l.href === "/cart" && cartCount > 0 && (
                  <span
                    key={cartCount}
                    className="badge-pop grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-pink-500 px-1 text-[11px] font-bold text-white shadow"
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/account/profile"
            title={email ?? undefined}
            className="group flex items-center gap-2.5 rounded-full border border-border bg-surface py-1 pl-1 pr-4 text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary transition-transform group-hover:scale-110">
              {initials(name)}
            </span>
            Mon compte
          </Link>
          <LogoutButton />
        </div>
      </nav>
    </div>
  );
}
