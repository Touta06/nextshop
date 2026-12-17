import { NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Commentaire trop court.").max(1000),
});

export async function POST(request: Request) {
  const user = await getSession();

  if (!user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  if (user.role !== "CLIENT") {
    return NextResponse.json(
      { error: "Seuls les clients peuvent laisser un avis." },
      { status: 403 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Données invalides." },
      { status: 422 },
    );
  }

  const { productId, rating, comment } = parsed.data;

  // Il faut avoir acheté (et payé) le produit
  const purchased = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: {
        userId: user.id,
        status: { in: ["PAID", "SHIPPED", "DELIVERED"] },
      },
    },
    select: { id: true },
  });

  if (!purchased) {
    return NextResponse.json(
      { error: "Tu dois avoir acheté ce produit pour laisser un avis." },
      { status: 403 },
    );
  }

  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Tu as déjà laissé un avis sur ce produit." },
      { status: 409 },
    );
  }

  await prisma.review.create({
    data: { userId: user.id, productId, rating, comment, status: "PENDING" },
  });

  return NextResponse.json({ success: true }, { status: 201 });
}
