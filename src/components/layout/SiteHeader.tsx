"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "../brand/Logo";
import { LogoutButton } from "../forms/LogoutButton";

type Props = {
  user?: { name?: string | null; email?: string | null } | null;
  cartCount?: number;
};

const t = {
  login: "Connexion",
  register: "S'inscrire",
  account: "Mon compte",
  search: "Rechercher un produit…",
  hint: "Entrée pour valider · Échap pour fermer",
  cart: "Panier",
  suggestions: ["Nouveautés", "Promotions", "Accessoires"],
};

function initials(name?: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

/* ---------- Icône qui se rapproche du curseur ---------- */
function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className="transition-transform duration-200 ease-out"
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      }}
      onMouseLeave={() => {
        const el = ref.current;
        if (el) el.style.transform = "";
      }}
    >
      {children}
    </div>
  );
}

const iconBtn =
  "relative grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

export function SiteHeader({ user, cartCount = 0 }: Props) {
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  /* Raccourci Ctrl/⌘ + K et Échap */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [searchOpen]);

  function submitSearch(value: string) {
    const q = value.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(q)}`);
  }

  /* Halo qui suit la souris */
  function onMove(e: React.MouseEvent) {
    const el = navRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }

  return (
    <>
      <div className="sticky top-0 z-50 px-4 pt-4">
        <nav
          ref={navRef}
          onMouseMove={onMove}
          aria-label="Navigation principale"
          className="group/nav relative mx-auto flex w-full max-w-6xl items-center justify-between gap-3 overflow-hidden rounded-full border border-border bg-surface/70 py-2 pl-3 pr-2 shadow-lg backdrop-blur-xl"
        >
          {/* halo lumineux */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/nav:opacity-100"
            style={{
              background:
                "radial-gradient(260px circle at var(--mx,50%) var(--my,50%), rgba(139,92,246,0.18), rgba(59,130,246,0.10) 45%, transparent 70%)",
            }}
          />

          {/* Logo */}
          <Link
            href="/"
            className="relative z-10"
            aria-label="NextShop, accueil"
          >
            <Logo />
          </Link>

          {/* Actions */}
          <div className="relative z-10 flex items-center gap-1 sm:gap-2">
            {/* Recherche */}
            <Magnetic>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t.search}
                className="flex h-10 items-center gap-2 rounded-full px-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <kbd className="hidden rounded-md border border-border px-1.5 py-0.5 text-[10px] font-medium md:block">
                  Ctrl K
                </kbd>
              </button>
            </Magnetic>

            {/* Panier */}
            <Magnetic>
              <Link href="/cart" aria-label={t.cart} className={iconBtn}>
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 4h2l2.4 11.2a2 2 0 002 1.6h7.2a2 2 0 002-1.5L20 8H6.2" />
                  <circle cx="10" cy="20" r="1.2" />
                  <circle cx="17" cy="20" r="1.2" />
                </svg>
                {cartCount > 0 && (
                  <span
                    key={cartCount}
                    className="badge-pop absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-pink-500 px-1 text-[11px] font-bold text-white shadow"
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
            </Magnetic>

            {/* Connexion / Mon compte + déconnexion */}
            {user ? (
              <div className="flex items-center gap-1">
                <Link
                  href="/account/profile"
                  title={user.email ?? undefined}
                  className="group flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-4 text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary transition-transform group-hover:scale-110">
                    {initials(user.name)}
                  </span>
                  <span className="hidden sm:inline">{t.account}</span>
                </Link>

                <LogoutButton />
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/login"
                  className="spin-border rounded-full px-5 py-2 text-sm font-semibold transition-transform hover:scale-105"
                >
                  {t.login}
                </Link>

                <Link
                  href="/register"
                  className="aurora-btn group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <span className="relative z-10">{t.register}</span>
                  <svg
                    viewBox="0 0 24 24"
                    className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Recherche plein écran */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-background/60 px-4 pt-[18vh] backdrop-blur-md"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="search-in w-full max-w-xl rounded-3xl border border-border bg-surface p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch(query);
              }}
              className="flex items-center gap-3 px-2"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6 text-muted-foreground"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.search}
                className="w-full bg-transparent py-3 text-lg outline-none placeholder:text-muted-foreground"
              />
            </form>

            <div className="mt-3 flex flex-wrap gap-2 border-t border-border px-2 pt-4">
              {t.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => submitSearch(s)}
                  className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
            <p className="mt-4 px-2 text-xs text-muted-foreground">{t.hint}</p>
          </div>
        </div>
      )}
    </>
  );
}
