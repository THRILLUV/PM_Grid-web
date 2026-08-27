"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Blobs } from "../../components/Blobs";
import { LangSwitch, useI18n } from "../../lib/i18n";
import { PROFILE_KEY, type Profile } from "../../lib/messages";

export default function AppHome() {
  const router = useRouter();
  const { t, roleLabel } = useI18n();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      const p = raw ? (JSON.parse(raw) as Profile) : null;
      if (!p?.nickname || !p?.role) {
        router.replace("/signup");
        return;
      }
      setProfile(p);
    } catch {
      router.replace("/signup");
    }
  }, [router]);

  if (!profile) return null;

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Blobs />
      <header className="sticky top-0 z-30 px-4 pt-4">
        <nav className="glass mx-auto flex max-w-5xl items-center justify-between rounded-full px-4 py-2.5">
          <Link href="/app" className="text-sm font-semibold">PM Grid</Link>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <Link href="/settings" className="rounded-full px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/10">
              {profile.nickname}
            </Link>
          </div>
        </nav>
      </header>
      <main className="relative mx-auto max-w-5xl px-6 pb-24 pt-14">
        <h1 className="text-2xl font-semibold">{t("app.title")}</h1>
        <p className="mt-2 text-sm text-zinc-400">{roleLabel(profile.role)}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="glass rounded-3xl p-6">
            <p className="text-xs text-zinc-500">{t("app.personal")}</p>
            <h2 className="mt-2 text-lg font-semibold">{t("app.myBoard")}</h2>
            <a href="http://127.0.0.1:8765/" className="mt-4 inline-block text-sm text-sky-200">{t("app.open")}</a>
          </div>
          <div className="glass rounded-3xl p-6">
            <p className="text-xs text-zinc-500">{t("app.team")}</p>
            <h2 className="mt-2 text-lg font-semibold">{t("app.teamCode")}</h2>
            <p className="mt-2 text-sm text-zinc-500">{t("app.none")}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
