"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useI18n } from "../../lib/i18n";
import { isSupabaseConfigured } from "../../lib/supabase/env";
import { createClient } from "../../lib/supabase/client";
import { safeNextPath } from "../../lib/paths";

function loginHref(opts: { join?: boolean; next?: string | null }) {
  const params = new URLSearchParams();
  if (opts.join) params.set("join", "1");
  if (opts.next) params.set("next", safeNextPath(opts.next));
  const query = params.toString();
  return query ? `/login?${query}` : "/login";
}

export function LoginForm() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const nextRaw = searchParams.get("next");
  const next = safeNextPath(nextRaw);
  const join = searchParams.get("join") === "1";
  const [age, setAge] = useState(false);
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") ? t("login.fail") : null,
  );
  const [busy, setBusy] = useState(false);
  const ready = useMemo(() => age && terms && privacy, [age, terms, privacy]);
  const configured = isSupabaseConfigured();

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!ready || busy) return;
        if (!configured) {
          setError(t("login.needEnv"));
          return;
        }
        setBusy(true);
        setError(null);
        const supabase = createClient();
        const origin = window.location.origin;
        const { error: oauthError } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
            queryParams: { prompt: "select_account" },
          },
        });
        if (oauthError) {
          setBusy(false);
          setError(t("login.fail"));
        }
      }}
    >
      <button
        type="submit"
        disabled={!ready || busy}
        className="flex h-11 w-full items-center justify-center rounded-xl bg-white text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t(join ? "signup.google" : "login.google")}
      </button>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      {!configured ? <p className="text-sm text-zinc-500">{t("login.needEnv")}</p> : null}
      <label className="flex items-center gap-2 text-left text-sm text-zinc-300">
        <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} className="size-4 shrink-0" />
        {t("login.age")}
      </label>
      <label className="flex items-center gap-2 text-left text-sm text-zinc-300">
        <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="size-4 shrink-0" />
        <Link href="/terms" className="underline decoration-white/30">{t("login.terms")}</Link>
      </label>
      <label className="flex items-center gap-2 text-left text-sm text-zinc-300">
        <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} className="size-4 shrink-0" />
        <Link href="/privacy" className="underline decoration-white/30">{t("login.privacy")}</Link>
      </label>
      <Link
        href={loginHref({ join: !join, next: nextRaw })}
        className="block text-center text-sm text-zinc-500"
      >
        {t(join ? "signup.hasAccount" : "login.noAccount")}
      </Link>
      <Link href="/" className="block text-center text-sm text-zinc-500">
        {t("login.back")}
      </Link>
    </form>
  );
}
