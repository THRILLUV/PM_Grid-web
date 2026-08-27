"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useI18n } from "../../lib/i18n";
import { PROFILE_KEY } from "../../lib/messages";

export function LoginForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [age, setAge] = useState(false);
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const ready = useMemo(() => age && terms && privacy, [age, terms, privacy]);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready) return;
        let next = "/signup";
        try {
          const raw = localStorage.getItem(PROFILE_KEY);
          const p = raw ? JSON.parse(raw) : null;
          if (p?.nickname && p?.role) next = "/app";
        } catch {}
        router.push(next);
      }}
    >
      <button
        type="submit"
        disabled={!ready}
        className="flex h-11 w-full items-center justify-center rounded-xl bg-white text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t("login.google")}
      </button>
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
    </form>
  );
}
