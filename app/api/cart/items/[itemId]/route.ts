import { NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "../../../../../src/lib/dal";
import { prisma } from "../../../../../src/lib/prisma";

type RouteContext = { params: Promise<{ itemId: string }> };

const updateSchema = z.object({
  quantity: z.number().int().min(1).max(99),
});

export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getSession();

  if (!user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  const { itemId } = await params;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Quantité invalide." }, { status: 422 });
  }

  // La ligne doit appartenir au panier de l'utilisateur connecté
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cart: { userId: user.id } },
    include: { product: true },
  });

  if (!item) {
    return NextResponse.json(
      { error: "Article introuvable." },
      { status: 404 },
    );
  }

  if (parsed.data.quantity > item.product.stock) {
    return NextResponse.json(
      { error: `Stock insuffisant (${item.product.stock} disponible).` },
      { status: 409 },
    );
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity: parsed.data.quantity },
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await getSession();

  if (!user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  const { itemId } = await params;

  await prisma.cartItem.deleteMany({
    where: { id: itemId, cart: { userId: user.id } },
  });

  return NextResponse.json({ success: true });
}
