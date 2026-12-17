"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";

export function TiltCard({ children }: { children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const element = card.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    element.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 14}deg) rotateY(${(x - 0.5) * 14}deg) scale(1.03)`;

    if (glare.current) {
      glare.current.style.opacity = "1";
      glare.current.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.5), transparent 55%)`;
    }
  }

  function handleLeave() {
    if (card.current) {
      card.current.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)";
    }
    if (glare.current) {
      glare.current.style.opacity = "0";
    }
  }

  return (
    <div
      ref={card}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="relative rounded-xl transition-transform duration-200 ease-out will-change-transform"
    >
      {children}
      <div
        ref={glare}
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 mix-blend-overlay transition-opacity duration-300"
      />
    </div>
  );
}
