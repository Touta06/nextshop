"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const svg = (children: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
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

const ITEMS = [
  {
    href: "/products",
    label: "Boutique",
    icon: svg(
      <>
        <path d="M4 9l1.5-5h13L20 9" />
        <path d="M5 9v11h14V9" />
        <path d="M9 20v-6h6v6" />
      </>,
    ),
  },
  {
    href: "/cart",
    label: "Panier",
    icon: svg(
      <>
        <path d="M6 7h12l-1 13H7L6 7z" />
        <path d="M9 7a3 3 0 016 0" />
      </>,
    ),
  },
  {
    href: "/orders",
    label: "Commandes",
    icon: svg(
      <>
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
        <path d="M9 8h6M9 12h6" />
      </>,
    ),
  },
];

export function AnimatedNavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 rounded-full border border-white/70 bg-white/50 p-1 shadow-[0_8px_30px_-12px_rgba(124,58,237,0.45)] backdrop-blur-xl">
      {ITEMS.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group relative isolate flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 active:scale-95 ${
              active ? "text-white" : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <span
              className={`absolute inset-0 -z-10 rounded-full transition-opacity duration-300 ${
                active
                  ? "bg-gradient-to-r from-violet-600 to-blue-500 opacity-100 shadow-lg shadow-violet-500/30"
                  : "bg-gradient-to-r from-violet-500/15 to-blue-400/15 opacity-0 group-hover:opacity-100"
              }`}
            />
            {item.icon}
            <span className="relative block h-5 overflow-hidden">
              <span className="block leading-5 transition-transform duration-300 ease-out group-hover:-translate-y-full">
                {item.label}
              </span>
              <span className="absolute left-0 top-full block leading-5 transition-transform duration-300 ease-out group-hover:-translate-y-full">
                {item.label}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
