import { NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "../../../../src/lib/dal";
import { prisma } from "../../../../src/lib/prisma";

type RouteContext = { params: Promise<{ reviewId: string }> };

const moderationSchema = z.object({
  status: z.enum(["APPROVED", "HIDDEN"]),
});

export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getSession();

  if (!user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  if (user.role !== "MODERATOR" && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  const { reviewId } = await params;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = moderationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 422 });
  }

  const updated = await prisma.review.updateMany({
    where: { id: reviewId },
    data: { status: parsed.data.status },
  });

  if (updated.count === 0) {
    return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
