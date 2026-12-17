import Link from "next/link";

import { DashboardShell } from "../../../src/components/layout/DashboardShell";
import { ModerationButtons } from "../../../src/components/reviews/ModerationButtons";
import { requireRole } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";

export const instant = false;

const STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  APPROVED: "Approuvé",
  HIDDEN: "Masqué",
};

export default async function ModeratorReviewsPage() {
  const user = await requireRole(["MODERATOR", "ADMIN"]);

  const reviews = await prisma.review.findMany({
    include: {
      user: { select: { name: true } },
      product: { select: { name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const pending = reviews.filter((review) => review.status === "PENDING");
  const others = reviews.filter((review) => review.status !== "PENDING");

  const renderReview = (review: (typeof reviews)[number]) => (
    <li
      key={review.id}
      className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm"
    >
      <div className="max-w-xl">
        <div className="flex items-center gap-3">
          <p className="font-medium">{review.user.name}</p>
          <p className="text-sm">{"★".repeat(review.rating)}</p>
          <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs">
            {STATUS_LABELS[review.status] ?? review.status}
          </span>
        </div>
        <Link
          href={`/products/${review.product.slug}`}
          className="mt-1 block text-sm text-muted-foreground hover:underline"
        >
          {review.product.name}
        </Link>
        <p className="mt-3 text-sm leading-6">{review.comment}</p>
      </div>
      <ModerationButtons reviewId={review.id} status={review.status} />
    </li>
  );

  return (
    <DashboardShell
      user={user}
      title="Modération des avis"
      description="Approuve ou masque les avis des clients."
    >
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">En attente ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Aucun avis en attente.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">{pending.map(renderReview)}</ul>
        )}
      </section>

      {others.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Déjà traités</h2>
          <ul className="flex flex-col gap-4">{others.map(renderReview)}</ul>
        </section>
      )}
    </DashboardShell>
  );
}
