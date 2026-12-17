import Link from "next/link";

import { DashboardShell } from "../../../src/components/layout/DashboardShell";
import { requireRole } from "../../../src/lib/dal";
import { prisma } from "../../../src/lib/prisma";
import { ROLES } from "../../../src/lib/session";
import { updateUser } from "./actions";

export const instant = false;

const ROLE_LABELS: Record<string, string> = {
  CLIENT: "Client",
  MODERATOR: "Modérateur",
  ADMIN: "Administrateur",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(date);
}

export default async function AdminUsersPage() {
  const admin = await requireRole(["ADMIN"]);

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  return (
    <DashboardShell
      user={admin}
      title="Users"
      description="Manage accounts and user roles."
    >
      <div className="flex">
        <Link
          href="/admin"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Retour au tableau de bord
        </Link>
      </div>

      <section className="flex flex-col gap-4">
        {users.map((user) => {
          const isSelf = user.id === admin.id;

          return (
            <form
              key={user.id}
              action={updateUser}
              className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm"
            >
              <input type="hidden" name="id" value={user.id} />

              <div className="min-w-48 flex-1">
                <p className="font-semibold">
                  {user.name}
                  {isSelf ? (
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      (vous)
                    </span>
                  ) : null}
                </p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Inscrit le {formatDate(user.createdAt)}
                </p>
              </div>

              <label className="flex flex-col gap-1 text-sm">
                Rôle
                <select
                  name="role"
                  defaultValue={user.role}
                  disabled={isSelf}
                  className="rounded-lg border border-border bg-background px-3 py-2"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2 pb-2 text-sm">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={user.isActive}
                  disabled={isSelf}
                />
                Actif
              </label>

              <button
                type="submit"
                disabled={isSelf}
                className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-40"
              >
                Enregistrer
              </button>
            </form>
          );
        })}
      </section>
    </DashboardShell>
  );
}
