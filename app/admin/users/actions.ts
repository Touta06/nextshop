"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";
import { ROLES, type Role } from "../../../src/lib/session";

export async function updateUser(formData: FormData) {
  const admin = await requireRole(["ADMIN"]);

  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "");
  const isActive = formData.get("isActive") === "on";

  if (!id || !ROLES.includes(role as Role)) {
    return;
  }

  // Un admin ne peut pas modifier son propre compte
  if (id === admin.id) {
    return;
  }

  await prisma.user.update({
    where: { id },
    data: { role, isActive },
  });

  revalidatePath("/admin/users");
}
