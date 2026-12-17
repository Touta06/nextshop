import type { ReactNode } from "react";

import type { AuthenticatedUser } from "../../lib/dal";
import { getCartCount } from "../../lib/cart";
import { AccountNavbar } from "./AccountNavbar";

type DashboardShellProps = {
  user: AuthenticatedUser;
  title: string;
  description: string;
  children: ReactNode;
};

export async function DashboardShell({
  user,
  title,
  description,
  children,
}: DashboardShellProps) {
  const cartCount = await getCartCount(user.id);

  return (
    <main className="min-h-screen bg-background px-5 pb-12 pt-4 text-foreground sm:px-6">
      <AccountNavbar
        name={user.name}
        email={user.email}
        cartCount={cartCount}
      />

      <div className="mx-auto mt-8 flex w-full max-w-5xl flex-col gap-6 sm:gap-8">
        <header className="flex flex-col gap-2 rounded-2xl border border-border bg-surface px-6 py-6 shadow-sm sm:px-8">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </header>
        {children}
      </div>
    </main>
  );
}
