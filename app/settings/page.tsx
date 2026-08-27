"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Blobs } from "../../components/Blobs";
import { LangSwitch, useI18n } from "../../lib/i18n";
import { PROFILE_KEY, ROLES, type Profile, type RoleId } from "../../lib/messages";

export default function SettingsPage() {
  const router = useRouter();
  const { t, roleLabel } = useI18n();
  const [nickname, setNickname] = useState("");
  const [role, setRole] = useState<RoleId | "">("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      const p = raw ? (JSON.parse(raw) as Profile) : null;
      if (!p?.nickname) {
        router.replace("/signup");
        return;
      }
      setNickname(p.nickname);
      setRole(p.role);
    } catch {
      router.replace("/signup");
    }
  }, [router]);

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Blobs />
      <header className="sticky top-0 z-30 px-4 pt-4">
        <nav className="glass mx-auto flex max-w-xl items-center justify-between rounded-full px-4 py-2.5">
          <Link href="/app" className="text-sm font-semibold">PM Grid</Link>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <Link href="/app" className="text-sm text-zinc-300">{t("nav.boards")}</Link>
          </div>
        </nav>
      </header>
      <main className="relative mx-auto max-w-xl px-6 pb-24 pt-14">
        <h1 className="text-2xl font-semibold">{t("acct.title")}</h1>
        <form
          className="glass mt-6 space-y-4 rounded-3xl p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!nickname.trim() || !role) return;
            localStorage.setItem(
              PROFILE_KEY,
              JSON.stringify({ nickname: nickname.trim(), role }),
            );
            setSaved(true);
          }}
        >
          <label className="block text-xs text-zinc-500">
            {t("signup.nick")}
            <input
              value={nickname}
              maxLength={20}
              onChange={(e) => { setNickname(e.target.value); setSaved(false); }}
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-black/30 px-3 text-sm text-white"
            />
          </label>
          <fieldset>
            <legend className="text-xs text-zinc-500">{t("signup.role")}</legend>
            <div className="mt-2 space-y-2">
              {ROLES.map((item) => (
                <label
                  key={item.id}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${
                    role === item.id ? "border-white bg-white/10" : "border-white/15"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    className="size-4 shrink-0"
                    checked={role === item.id}
                    onChange={() => { setRole(item.id); setSaved(false); }}
                  />
                  {roleLabel(item.id)}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex justify-between pt-2 text-sm text-zinc-400">
            <span>{t("acct.email")}</span><span>thrilluv@gmail.com</span>
          </div>
          <div className="flex justify-between text-sm text-zinc-400">
            <span>{t("acct.method")}</span><span>Google</span>
          </div>
          {saved ? <p className="text-sm text-emerald-300">{t("acct.saved")}</p> : null}
          <div className="flex flex-wrap gap-2 pt-2">
            <button type="submit" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950">
              {t("acct.save")}
            </button>
            <button type="button" className="rounded-full bg-white/10 px-4 py-2 text-sm" onClick={() => router.push("/")}>
              {t("acct.out")}
            </button>
            <button
              type="button"
              className="rounded-full px-4 py-2 text-sm text-red-300"
              onClick={() => {
                if (confirm(t("acct.delQ"))) {
                  localStorage.removeItem(PROFILE_KEY);
                  router.push("/");
                }
              }}
            >
              {t("acct.del")}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
