"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useI18n } from "../../lib/i18n";
import { isSupabaseConfigured } from "../../lib/supabase/env";
import { createClient } from "../../lib/supabase/client";
import { safeNextPath } from "../../lib/paths";

function ConsentRow({
  checked,
  onChange,
  label,
  href,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  href?: string;
}) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-2 text-left text-sm text-zinc-300">
      <label className="flex min-w-0 flex-1 items-center gap-2">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="size-4 shrink-0"
        />
        <span>{label}</span>
      </label>
      {href ? (
        <Link
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs text-zinc-400 underline decoration-white/30 hover:text-zinc-200"
        >
          {t("signup.viewAll")}
        </Link>
      ) : null}
    </div>
  );
}

export function SignupJoinForm() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [age, setAge] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const all = terms && privacy && marketing && age;
  const ready = useMemo(() => terms && privacy && age, [terms, privacy, age]);
  const configured = isSupabaseConfigured();

  return (
    <form
      className="mt-6 space-y-4"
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
      <label className="flex items-center gap-2 text-left text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={all}
          onChange={(e) => {
            const nextAll = e.target.checked;
            setTerms(nextAll);
            setPrivacy(nextAll);
            setMarketing(nextAll);
            setAge(nextAll);
          }}
          className="size-4 shrink-0"
        />
        {t("signup.agreeAll")}
      </label>
      <ConsentRow
        checked={terms}
        onChange={setTerms}
        label={t("signup.agreeTerms")}
        href="/legal/terms"
      />
      <ConsentRow
        checked={privacy}
        onChange={setPrivacy}
        label={t("signup.agreePrivacy")}
        href="/legal/privacy"
      />
      <ConsentRow
        checked={marketing}
        onChange={setMarketing}
        label={t("signup.agreeMarketing")}
      />
      <ConsentRow
        checked={age}
        onChange={setAge}
        label={t("signup.age")}
      />
      <button
        type="submit"
        disabled={!ready || busy}
        className="flex h-11 w-full items-center justify-center rounded-xl bg-white text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t("signup.google")}
      </button>
      <p className="text-xs leading-5 text-zinc-300">{t("signup.needRequired")}</p>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      {!configured ? <p className="text-sm text-zinc-400">{t("login.needEnv")}</p> : null}
      <Link href="/login" className="block text-center text-sm text-zinc-300 hover:text-white">
        {t("signup.hasAccount")}
      </Link>
    </form>
  );
}
