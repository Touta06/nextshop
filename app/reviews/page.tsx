import Link from "next/link";
import { redirect } from "next/navigation";

import { AnimatedBackdrop } from "../../src/components/home/AnimatedBackdrop";
import { Reveal } from "../../src/components/home/Reveal";
import { getSession } from "../../src/lib/dal";
import { prisma } from "../../src/lib/prisma";
export const instant = false;

const STATUS_LABEL: Record<string, string> = {
  PENDING: "En attente",
  APPROVED: "Publié",
  HIDDEN: "Masqué",
};

export default async function MyReviewsPage() {
  const user = await getSession();

  if (!user) redirect("/login?next=/reviews");

  const reviews = await prisma.review.findMany({
    where: { userId: user.id },
    include: { product: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-background text-foreground">
      <AnimatedBackdrop className="min-h-screen">
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-10 sm:py-16">
          <Link
            href="/account"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← Mon compte
          </Link>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
            My reviews
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {reviews.length} avis
          </p>

          {reviews.length === 0 ? (
            <p className="mt-10 text-muted-foreground">
              Vous n&apos;avez pas encore laissé d&apos;avis.
            </p>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {reviews.map((review, index) => (
                <Reveal key={review.id} delay={(index % 2) * 120}>
                  <article className="h-full rounded-xl border border-border bg-surface/80 p-6 shadow-sm backdrop-blur-md">
                    <div className="flex items-start justify-between gap-4">
                      <Link
                        href={`/products/${review.product.id}`}
                        className="font-semibold hover:underline"
                      >
                        {review.product.name}
                      </Link>
                      <span className="text-sm text-primary">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {review.comment}
                    </p>

                    <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {review.createdAt.toLocaleDateString("fr-FR")}
                      </span>
                      <span className="rounded-full border border-border px-2.5 py-1">
                        {STATUS_LABEL[review.status] ?? review.status}
                      </span>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </AnimatedBackdrop>
    </main>
  );
}
