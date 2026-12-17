"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type AddToCartButtonProps = {
  productId: string;
  disabled?: boolean;
};

export function AddToCartButton({ productId, disabled }: AddToCartButtonProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [added, setAdded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleClick() {
    setMessage("");
    setAdded(false);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setIsError(true);
        setMessage(result.error ?? "Impossible d'ajouter au panier.");
        return;
      }

      setIsError(false);
      setAdded(true);
      setMessage("Ajouté au panier.");
    } catch {
      setIsError(true);
      setMessage("Impossible de joindre le serveur.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || isSubmitting}
        className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {isSubmitting ? "Ajout..." : "Ajouter au panier"}
      </button>
      {message && (
        <p
          role="status"
          className={`text-sm ${isError ? "text-red-600" : "text-green-700"}`}
        >
          {message}{" "}
          {added && (
            <Link
              href="/cart"
              className="font-medium underline underline-offset-4"
            >
              Voir le panier
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
