"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogout() {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });

      if (!response.ok) {
        setError("Déconnexion impossible. Réessayez.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Serveur injoignable. Réessayez.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleLogout}
        disabled={isSubmitting}
        aria-label="Se déconnecter"
        title="Se déconnecter"
        className="group grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition-all duration-300 hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg
          viewBox="0 0 24 24"
          className={`h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 ${
            isSubmitting ? "animate-pulse" : ""
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
          <path d="M16 17l5-5-5-5" />
          <path d="M21 12H9" />
        </svg>
      </button>
      {error && (
        <p
          role="alert"
          className="absolute right-0 top-12 z-50 w-max rounded-lg border border-border bg-surface px-3 py-2 text-xs text-muted-foreground shadow-lg"
        >
          {error}
        </p>
      )}
    </div>
  );
}
