"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Values = {
  name: string;
  email: string;
  phone: string;
  address: string;
  avatarColor: string;
};

type Props = {
  initial: Values;
  role: string;
  memberSince: string;
  stats: { label: string; value: string }[];
};

const COLORS: Record<string, string> = {
  violet: "from-violet-600 to-blue-500",
  blue: "from-blue-500 to-cyan-400",
  emerald: "from-emerald-400 to-teal-500",
  amber: "from-amber-400 to-orange-500",
  pink: "from-pink-500 to-rose-400",
};

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrateur",
  MODERATOR: "Modérateur",
  CLIENT: "Client",
};

const input =
  "mt-1.5 w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-primary/30";

function strength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const STRENGTH = [
  { label: "Trop faible", bar: "bg-red-500" },
  { label: "Faible", bar: "bg-red-500" },
  { label: "Moyen", bar: "bg-amber-500" },
  { label: "Bon", bar: "bg-emerald-500" },
  { label: "Excellent", bar: "bg-emerald-500" },
];

export function ProfileForm({ initial, role, memberSince, stats }: Props) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [values, setValues] = useState(initial);
  const [tab, setTab] = useState<"profile" | "security">("profile");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });

  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  const set = (key: keyof Values, value: string) =>
    setValues((v) => ({ ...v, [key]: value }));

  const initials =
    values.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "?";

  async function saveProfile() {
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setMessage({ ok: false, text: data.error ?? "Erreur d'enregistrement." });
      return;
    }
    setSaved(values);
    setMessage({ ok: true, text: "Profil enregistré." });
    router.refresh();
  }

  async function savePassword() {
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/account/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pw),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setMessage({ ok: false, text: data.error ?? "Erreur." });
      return;
    }
    setPw({ currentPassword: "", newPassword: "" });
    setMessage({ ok: true, text: "Mot de passe modifié." });
  }

  const score = strength(pw.newPassword);

  return (
    <div className="space-y-6">
      {/* Carte d'aperçu en direct */}
      <section className="fade-up overflow-hidden rounded-2xl border border-border bg-surface/80 p-6 shadow-lg backdrop-blur-md sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <span
            className={`grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br ${COLORS[values.avatarColor] ?? COLORS.violet} text-2xl font-bold text-white shadow-lg transition-all duration-500`}
          >
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-3xl font-semibold tracking-tight">
              {values.name || "Votre nom"}
            </h1>
            <p className="truncate text-sm text-muted-foreground">
              {values.email}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">
                {ROLE_LABEL[role] ?? role}
              </span>
              <span className="text-muted-foreground">
                Membre depuis le {memberSince}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-border bg-surface p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                {s.label}
              </p>
              <p className="mt-1 text-xl font-semibold">{s.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Onglets */}
      <div className="inline-flex rounded-full border border-border bg-surface/80 p-1 backdrop-blur-md">
        {(
          [
            ["profile", "Informations"],
            ["security", "Sécurité"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setMessage(null);
            }}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              tab === id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {message && (
        <p
          role="status"
          className={`rounded-lg px-4 py-3 text-sm font-medium ${
            message.ok
              ? "bg-emerald-100 text-emerald-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </p>
      )}

      {tab === "profile" ? (
        <section className="rounded-2xl border border-border bg-surface/80 p-6 shadow-lg backdrop-blur-md sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Nom complet
              <input
                className={input}
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </label>
            <label className="text-sm font-medium">
              Email
              <input
                type="email"
                className={input}
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </label>
            <label className="text-sm font-medium">
              Téléphone
              <input
                className={input}
                value={values.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+216 ..."
              />
            </label>
            <label className="text-sm font-medium">
              Adresse de livraison par défaut
              <input
                className={input}
                value={values.address}
                onChange={(e) => set("address", e.target.value)}
              />
            </label>
          </div>

          <div className="mt-6">
            <p className="text-sm font-medium">Couleur de l&apos;avatar</p>
            <div className="mt-2 flex gap-3">
              {Object.entries(COLORS).map(([key, gradient]) => (
                <button
                  key={key}
                  type="button"
                  aria-label={key}
                  onClick={() => set("avatarColor", key)}
                  className={`h-9 w-9 rounded-full bg-gradient-to-br ${gradient} transition-all hover:scale-110 ${
                    values.avatarColor === key
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-surface"
                      : ""
                  }`}
                />
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-border bg-surface/80 p-6 shadow-lg backdrop-blur-md sm:p-8">
          <div className="grid max-w-md gap-5">
            <label className="text-sm font-medium">
              Mot de passe actuel
              <input
                type="password"
                autoComplete="current-password"
                className={input}
                value={pw.currentPassword}
                onChange={(e) =>
                  setPw((p) => ({ ...p, currentPassword: e.target.value }))
                }
              />
            </label>
            <label className="text-sm font-medium">
              Nouveau mot de passe
              <input
                type="password"
                autoComplete="new-password"
                className={input}
                value={pw.newPassword}
                onChange={(e) =>
                  setPw((p) => ({ ...p, newPassword: e.target.value }))
                }
              />
            </label>

            {pw.newPassword && (
              <div>
                <div className="flex gap-1.5">
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        i < score ? STRENGTH[score].bar : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Force : {STRENGTH[score].label}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={savePassword}
              disabled={
                busy || !pw.currentPassword || pw.newPassword.length < 8
              }
              className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50"
            >
              {busy ? "Modification..." : "Changer le mot de passe"}
            </button>
          </div>
        </section>
      )}

      {/* Barre « modifications non enregistrées » */}
      <div
        className={`fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 transition-all duration-300 ${
          dirty && tab === "profile"
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-8 opacity-0"
        }`}
      >
        <div className="flex items-center gap-4 rounded-full border border-border bg-surface px-5 py-3 shadow-2xl">
          <span className="text-sm font-medium">
            Modifications non enregistrées
          </span>
          <button
            type="button"
            onClick={() => setValues(saved)}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={saveProfile}
            disabled={busy}
            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}
