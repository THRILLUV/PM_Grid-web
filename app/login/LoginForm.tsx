"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useI18n } from "../../lib/i18n";
import { isSupabaseConfigured } from "../../lib/supabase/env";
import { createClient } from "../../lib/supabase/client";
import { safeNextPath } from "../../lib/paths";

export function LoginForm() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const [error, setError] = useState<string | null>(
    searchParams.get("error") ? t("login.fail") : null,
  );
  const [busy, setBusy] = useState(false);
  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) router.replace(next);
    });
  }, [configured, next, router]);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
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
        disabled={busy}
        className="flex h-11 w-full items-center justify-center rounded-xl bg-white text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t("login.google")}
      </button>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      {!configured ? <p className="text-sm text-zinc-400">{t("login.needEnv")}</p> : null}
      <Link href="/signup" className="block text-center text-sm text-zinc-300 hover:text-white">
        {t("login.noAccount")}
      </Link>
      <Link href="/" className="block text-center text-sm text-zinc-400 hover:text-zinc-200">
        {t("login.back")}
      </Link>
    </form>
  );
}
