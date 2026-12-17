"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type CartItemControlsProps = {
  itemId: string;
  quantity: number;
};

export function CartItemControls({ itemId, quantity }: CartItemControlsProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function send(method: "PATCH" | "DELETE", nextQuantity?: number) {
    setError("");
    setIsBusy(true);

    try {
      const response = await fetch(`/api/cart/items/${itemId}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body:
          method === "PATCH"
            ? JSON.stringify({ quantity: nextQuantity })
            : undefined,
      });

      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        setError(result.error ?? "Une erreur est survenue.");
        return;
      }

      router.refresh();
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setIsBusy(false);
    }
  }

  const buttonClass =
    "h-9 w-9 rounded-lg border border-border bg-surface text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={buttonClass}
          disabled={isBusy || quantity <= 1}
          onClick={() => send("PATCH", quantity - 1)}
          aria-label="Diminuer la quantité"
        >
          −
        </button>
        <span className="w-8 text-center text-sm font-medium">{quantity}</span>
        <button
          type="button"
          className={buttonClass}
          disabled={isBusy}
          onClick={() => send("PATCH", quantity + 1)}
          aria-label="Augmenter la quantité"
        >
          +
        </button>
      </div>
      <button
        type="button"
        disabled={isBusy}
        onClick={() => send("DELETE")}
        className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground disabled:opacity-50"
      >
        Retirer
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
