"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";

type HeroSpotlightProps = {
  children: ReactNode;
  className?: string;
};

export function HeroSpotlight({
  children,
  className = "",
}: HeroSpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    element.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    element.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(520px circle at var(--mx, 50%) var(--my, 40%), rgba(124,58,237,0.18), transparent 60%)",
        }}
      />
      {children}
    </div>
  );
}
