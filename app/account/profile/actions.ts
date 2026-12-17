"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getSession } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";

export async function updateProfile(formData: FormData) {
  const user = await getSession();
  if (!user) redirect("/login?next=/account/profile");

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!name || !email) {
    redirect("/account/profile?error=missing");
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { name, email },
    });
  } catch {
    // Probablement un email déjà utilisé (contrainte @unique)
    redirect("/account/profile?error=email");
  }

  revalidatePath("/", "layout");
  redirect("/account/profile?saved=1");
}
