import { prisma } from "./prisma";

export async function getCartCount(userId?: string | null) {
  if (!userId) return 0;

  const result = await prisma.cartItem.aggregate({
    where: { cart: { userId } },
    _sum: { quantity: true },
  });

  return result._sum.quantity ?? 0;
}
