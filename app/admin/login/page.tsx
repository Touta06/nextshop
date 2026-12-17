import Link from "next/link";

import { AuthForm } from "../../../src/components/forms/AuthForm";

export const instant = false;

type AdminLoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getAdminRedirectPath(value: string | string[] | undefined) {
  const path = Array.isArray(value) ? value[0] : value;

  if (
    path &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.includes("\\") &&
    !/[\u0000-\u001f]/.test(path)
  ) {
    return path;
  }

  return undefined; // ← au lieu de "/"
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;
  const nextPath = getAdminRedirectPath(params.next);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-12 text-foreground">
      <section className="flex w-full max-w-md flex-col gap-7 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            NextShop administration
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Sign in with an active administrator account.
          </p>
        </div>
        <AuthForm mode="admin-login" nextPath={nextPath} />
        <Link
          className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
          href="/"
        >
          Return to store
        </Link>
      </section>
    </main>
  );
}
