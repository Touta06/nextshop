import { useId } from "react";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  const id = useId();

  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="4" y1="4" x2="44" y2="44">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="0.55" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill={`url(#${id})`} />
      <path
        d="M16 33V15l16 18V15"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M37 8v6M34 11h6"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

export function Logo({ showName = true }: { showName?: boolean }) {
  return (
    <span className="group inline-flex items-center gap-2.5">
      <LogoMark className="h-9 w-9 shrink-0 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" />
      {showName && (
        <span className="text-base font-bold tracking-tight">
          Next
          <span className="bg-gradient-to-r from-violet-600 via-blue-500 to-pink-500 bg-clip-text text-transparent">
            Shop
          </span>
        </span>
      )}
    </span>
  );
}
