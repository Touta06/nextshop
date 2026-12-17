import Link from "next/link";

import { AuthForm } from "../../src/components/forms/AuthForm";
import { AnimatedBackdrop } from "../../src/components/home/AnimatedBackdrop";

export const instant = false;

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <AnimatedBackdrop className="flex min-h-screen items-center justify-center px-6 py-12">
        <section
          className="fade-up relative z-10 flex w-full max-w-md flex-col gap-7 rounded-2xl border border-border bg-surface/80 p-6 shadow-lg backdrop-blur-md sm:p-8"
          style={{ animationDelay: "100ms" }}
        >
          <div>
            <p
              className="fade-up text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
              style={{ animationDelay: "250ms" }}
            >
              Join NextShop
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              <span
                className="word-in mr-[0.25em]"
                style={{ animationDelay: "400ms" }}
              >
                Create
              </span>
              <span
                className="shimmer-text"
                style={{ animationDelay: "510ms" }}
              >
                account
              </span>
            </h1>
            <p
              className="fade-up mt-2 text-sm leading-6 text-muted-foreground"
              style={{ animationDelay: "700ms" }}
            >
              Quelques secondes suffisent pour commencer.
            </p>
          </div>

          <div className="fade-up" style={{ animationDelay: "850ms" }}>
            <AuthForm mode="register" />
          </div>

          <p
            className="fade-up text-sm text-muted-foreground"
            style={{ animationDelay: "1000ms" }}
          >
            Déjà inscrit ?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </section>
      </AnimatedBackdrop>
    </main>
  );
}
