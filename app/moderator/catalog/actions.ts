"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";

export async function updateProduct(formData: FormData) {
  await requireRole(["MODERATOR", "ADMIN"]);

  const id = String(formData.get("id") ?? "");
  const price = Number(String(formData.get("price") ?? "").replace(",", "."));
  const stock = Number(formData.get("stock"));
  const isPublished = formData.get("isPublished") === "on";

  if (
    !id ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    return;
  }

  await prisma.product.update({
    where: { id },
    data: {
      priceCents: Math.round(price * 100),
      stock,
      isPublished,
    },
  });

  revalidatePath("/moderator/catalog");
  revalidatePath("/products");
}
