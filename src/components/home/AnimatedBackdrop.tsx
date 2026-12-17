import type { ReactNode } from "react";

import { HeroSpotlight } from "./HeroSpotlight";

type AnimatedBackdropProps = {
  children: ReactNode;
  className?: string;
};

export function AnimatedBackdrop({
  children,
  className = "",
}: AnimatedBackdropProps) {
  return (
    <HeroSpotlight className={className}>
      <div className="hero-blob hero-blob-a" />
      <div className="hero-blob hero-blob-b" />
      <div className="hero-blob hero-blob-c" />
      {children}
    </HeroSpotlight>
  );
}
