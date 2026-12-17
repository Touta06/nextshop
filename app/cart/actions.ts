"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getSession } from "../../src/lib/dal";
import { prisma } from "../../src/lib/prisma";

export async function addToCart(productId: string) {
  const user = await getSession();
  if (!user) redirect("/login?next=/");

  // 1. Trouver le panier de l'utilisateur, ou le créer
  let cart = await prisma.cart.findFirst({ where: { userId: user.id } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId: user.id } });
  }

  // 2. Ajouter l'article, ou augmenter la quantité
  const existing = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId },
  });

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: { increment: 1 } },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity: 1 },
    });
  }

  revalidatePath("/", "layout");
}
