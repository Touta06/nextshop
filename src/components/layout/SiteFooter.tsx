import Link from "next/link";

import { Reveal } from "../home/Reveal";
import { Logo } from "../brand/Logo";
const COLUMNS = [
  {
    title: "Boutique",
    links: [
      { label: "Tous les produits", href: "/products" },
      { label: "Panier", href: "/cart" },
      { label: "Mes commandes", href: "/orders" },
    ],
  },
  {
    title: "Compte",
    links: [
      { label: "Mon compte", href: "/account/profile" },
      { label: "Connexion", href: "/login" },
      { label: "Créer un compte", href: "/register" },
    ],
  },
  {
    title: "Informations",
    links: [
      { label: "Livraison", href: "#" },
      { label: "Retours", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
];

const PERKS = [
  { icon: "🚚", title: "Livraison rapide", text: "Partout en Tunisie" },
  { icon: "🔒", title: "Paiement sécurisé", text: "Vos données protégées" },
  { icon: "↩️", title: "Retours faciles", text: "Sous 14 jours" },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-border bg-surface/60">
      {/* lueurs décoratives */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-violet-500/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-6xl px-6 py-16">
        {/* Bannière */}
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-violet-600 via-blue-500 to-pink-500 p-8 text-white shadow-xl sm:p-12">
            <div
              aria-hidden
              className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/20 blur-2xl"
            />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-md">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Prêt à trouver votre prochain essentiel ?
                </h2>
                <p className="mt-2 text-sm text-white/80">
                  Des produits utiles pour le travail, la maison et le plein
                  air.
                </p>
              </div>
              <Link
                href="/products"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                Voir la boutique
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Avantages */}
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {PERKS.map((perk, index) => (
            <Reveal key={perk.title} delay={index * 100}>
              <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface/80 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-xl">
                  {perk.icon}
                </span>
                <div>
                  <p className="text-sm font-semibold">{perk.title}</p>
                  <p className="text-xs text-muted-foreground">{perk.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Colonnes */}
        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" aria-label="NextShop, accueil">
              <Logo />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
              Un peu plus réfléchi. Beaucoup plus utile.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-sm text-foreground/80 transition-colors hover:text-foreground"
                    >
                      <span className="transition-transform duration-300 group-hover:translate-x-1">
                        {link.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bas de page */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
          <p>© 2026 NextShop. Tous droits réservés.</p>{" "}
          <p>Fait avec soin en Tunisie 🇹🇳</p>
        </div>
      </div>
    </footer>
  );
}
