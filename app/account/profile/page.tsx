import { redirect } from "next/navigation";

import { AccountNavbar } from "../../../src/components/layout/AccountNavbar";
import { getCartCount } from "../../../src/lib/cart";
import { getSession } from "../../../src/lib/dal";
import { updateProfile } from "./actions";

export const instant = false;

type Props = {
  searchParams: Promise<{ saved?: string; error?: string }>;
};

export default async function ProfilePage({ searchParams }: Props) {
  const user = await getSession();
  if (!user) redirect("/login?next=/account/profile");

  const cartCount = await getCartCount(user.id);
  const { saved, error } = await searchParams;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <AccountNavbar
        name={user.name}
        email={user.email}
        cartCount={cartCount}
      />

      <div className="mx-auto max-w-xl px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Mon compte</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Modifiez vos informations personnelles.
        </p>

        {saved && (
          <p className="mt-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700">
            Profil mis à jour.
          </p>
        )}
        {error === "email" && (
          <p className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700">
            Cet email est déjà utilisé.
          </p>
        )}
        {error === "missing" && (
          <p className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700">
            Tous les champs sont obligatoires.
          </p>
        )}

        <form
          action={updateProfile}
          className="mt-6 space-y-5 rounded-2xl border border-border bg-surface/80 p-6 shadow-sm backdrop-blur-md"
        >
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium">
              Nom
            </label>
            <input
              id="name"
              name="name"
              defaultValue={user.name ?? ""}
              required
              className="w-full rounded-lg border border-border bg-background px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={user.email}
              required
              className="w-full rounded-lg border border-border bg-background px-3 py-2"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Enregistrer
          </button>
        </form>
      </div>
    </main>
  );
}
