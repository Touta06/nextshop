"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ModerationButtonsProps = {
  reviewId: string;
  status: string;
};

export function ModerationButtons({
  reviewId,
  status,
}: ModerationButtonsProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function update(next: "APPROVED" | "HIDDEN") {
    setError("");
    setIsBusy(true);

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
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

  const base =
    "rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        {status !== "APPROVED" && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => update("APPROVED")}
            className={`${base} border-primary bg-primary text-primary-foreground hover:opacity-85`}
          >
            Approuver
          </button>
        )}
        {status !== "HIDDEN" && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => update("HIDDEN")}
            className={`${base} border-border bg-surface hover:bg-muted`}
          >
            Masquer
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
