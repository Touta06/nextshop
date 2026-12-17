"use client";

import { FormEvent, useState } from "react";

export function CheckoutForm() {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: formData.get("address") }),
      });
      const result = (await response.json()) as {
        error?: string;
        payUrl?: string;
      };

      if (!response.ok || !result.payUrl) {
        setError(result.error ?? "Impossible de passer la commande.");
        setIsSubmitting(false);
        return;
      }

      window.location.assign(result.payUrl);
    } catch {
      setError("Impossible de joindre le serveur.");
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <label className="flex flex-col gap-2 text-sm font-medium">
        <span>Adresse de livraison</span>
        <textarea
          name="address"
          required
          minLength={10}
          maxLength={300}
          rows={3}
          placeholder="Rue, ville, code postal, téléphone"
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm shadow-sm focus:border-foreground focus:outline-none focus:ring-2 focus:ring-foreground/10"
        />
      </label>
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-border bg-muted px-3 py-2.5 text-sm"
        >
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Redirection..." : "Payer maintenant"}
      </button>
    </form>
  );
}
