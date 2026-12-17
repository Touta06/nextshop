"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type ReviewFormProps = {
  productId: string;
};

export function ReviewForm({ productId }: ReviewFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [done, setDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating: Number(formData.get("rating")),
          comment: formData.get("comment"),
        }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setIsError(true);
        setMessage(result.error ?? "Impossible d'envoyer l'avis.");
        return;
      }

      setIsError(false);
      setDone(true);
      setMessage(
        "Merci ! Ton avis sera visible après validation par un modérateur.",
      );
      router.refresh();
    } catch {
      setIsError(true);
      setMessage("Impossible de joindre le serveur.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (done) {
    return <p className="text-sm text-green-700">{message}</p>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-w-xl flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm"
    >
      <h3 className="font-semibold">Laisser un avis</h3>
      <label className="flex flex-col gap-2 text-sm font-medium">
        <span>Note</span>
        <select
          name="rating"
          defaultValue="5"
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
        >
          <option value="5">★★★★★ (5)</option>
          <option value="4">★★★★ (4)</option>
          <option value="3">★★★ (3)</option>
          <option value="2">★★ (2)</option>
          <option value="1">★ (1)</option>
        </select>
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        <span>Commentaire</span>
        <textarea
          name="comment"
          required
          minLength={5}
          maxLength={1000}
          rows={3}
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-foreground focus:outline-none"
        />
      </label>
      {message && (
        <p
          role="status"
          className={`text-sm ${isError ? "text-red-600" : "text-green-700"}`}
        >
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Envoi..." : "Envoyer l'avis"}
      </button>
    </form>
  );
}
