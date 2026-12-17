import { NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2, "Nom trop court.").max(80),
  email: z.string().trim().toLowerCase().email("Email invalide."),
  phone: z.string().trim().max(30),
  address: z.string().trim().max(200),
  avatarColor: z.enum(["violet", "blue", "emerald", "amber", "pink"]),
});

export async function PATCH(request: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Données invalides." },
      { status: 422 },
    );
  }

  const { name, email, phone, address, avatarColor } = parsed.data;

  const taken = await prisma.user.findFirst({
    where: { email, NOT: { id: user.id } },
    select: { id: true },
  });
  if (taken) {
    return NextResponse.json(
      { error: "Cet email est déjà utilisé." },
      { status: 409 },
    );
  }

  // Le rôle n'est volontairement jamais modifiable ici
  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      email,
      phone: phone || null,
      address: address || null,
      avatarColor,
    },
  });

  return NextResponse.json({ success: true });
}
