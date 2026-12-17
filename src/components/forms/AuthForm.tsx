"use client";

import { FormEvent, useState } from "react";

type AuthFormProps = {
  mode: "login" | "register" | "admin-login";
  nextPath?: string;
};

type FieldErrors = Record<string, string[] | undefined>;

function isSafePath(path?: string): path is string {
  return (
    !!path &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.includes("\\") &&
    !/[\u0000-\u001f]/.test(path)
  );
}

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const isRegister = mode === "register";
  const isAdminLogin = mode === "admin-login";
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      const endpoint = isAdminLogin
        ? "/api/auth/admin/login"
        : `/api/auth/${mode}`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        redirectTo?: string;
        error?: string;
        issues?: FieldErrors;
      };

      if (!response.ok || !result.redirectTo) {
        setError(result.error ?? "Unable to complete authentication.");
        setFieldErrors(result.issues ?? {});
        return;
      }

      // Le chemin "next" n'est utilisé que s'il est sûr ;
      // sinon on suit la redirection calculée par le serveur selon le rôle.
      const destination =
        (mode === "login" || isAdminLogin) && isSafePath(nextPath)
          ? nextPath
          : result.redirectTo;
      window.location.assign(destination);
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex w-full flex-col gap-5" onSubmit={handleSubmit}>
      {isRegister && (
        <label className="flex flex-col gap-2 text-sm font-medium">
          <span>Name</span>
          <input
            name="name"
            required
            minLength={2}
            maxLength={60}
            autoComplete="name"
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm shadow-sm transition-shadow placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-foreground/10"
          />
          {fieldErrors.name?.[0] && (
            <span className="text-sm font-normal text-muted-foreground">
              {fieldErrors.name[0]}
            </span>
          )}
        </label>
      )}
      <label className="flex flex-col gap-2 text-sm font-medium">
        <span>Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm shadow-sm transition-shadow placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-foreground/10"
        />
        {fieldErrors.email?.[0] && (
          <span className="text-sm font-normal text-muted-foreground">
            {fieldErrors.email[0]}
          </span>
        )}
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        <span>Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={isRegister ? 8 : 1}
          autoComplete={isRegister ? "new-password" : "current-password"}
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm shadow-sm transition-shadow placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-foreground/10"
        />
        {fieldErrors.password?.[0] && (
          <span className="text-sm font-normal text-muted-foreground">
            {fieldErrors.password[0]}
          </span>
        )}
      </label>
      {isRegister && (
        <label className="flex flex-col gap-2 text-sm font-medium">
          <span>Confirm password</span>
          <input
            name="confirmPassword"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm shadow-sm transition-shadow placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-foreground/10"
          />
          {fieldErrors.confirmPassword?.[0] && (
            <span className="text-sm font-normal text-muted-foreground">
              {fieldErrors.confirmPassword[0]}
            </span>
          )}
        </label>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-border bg-muted px-3 py-2.5 text-sm"
        >
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting
          ? "Please wait..."
          : isRegister
            ? "Create account"
            : isAdminLogin
              ? "Admin sign in"
              : "Sign in"}
      </button>
    </form>
  );
}
