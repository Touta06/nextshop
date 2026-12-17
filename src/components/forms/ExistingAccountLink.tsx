"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ExistingAccountLink() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleClick() {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });

      if (!response.ok) {
        setError("Unable to continue to sign in. Please try again.");
        return;
      }

      router.push("/login");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isSubmitting}
        className="font-medium text-foreground underline underline-offset-4 disabled:opacity-50"
      >
        {isSubmitting ? "Opening sign in..." : "Sign in"}
      </button>
      {error && <span role="alert" className="text-sm text-muted-foreground">{error}</span>}
    </span>
  );
}
