"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Blobs } from "../../components/Blobs";
import { LangSwitch, useI18n } from "../../lib/i18n";
import { ROLES, type RoleId } from "../../lib/messages";
import { isCompleteProfile, isRoleId } from "../../lib/profile";
import { createClient } from "../../lib/supabase/client";

export default function SettingsPage() {
  const router = useRouter();
  const { t, roleLabel } = useI18n();
  const supabase = useMemo(() => createClient(), []);
  const [nickname, setNickname] = useState("");
  const [role, setRole] = useState<RoleId | "">("");
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.replace("/login?next=/settings");
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("nickname, role, email")
        .eq("id", data.user.id)
        .maybeSingle();
      if (cancelled) return;
      if (!isCompleteProfile(profile)) {
        router.replace("/signup?next=/settings");
        return;
      }
      setNickname(profile.nickname ?? "");
      if (isRoleId(profile.role)) setRole(profile.role);
      setEmail(profile.email || data.user.email || "");
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [router, supabase]);

  if (!ready) return null;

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
          onSubmit={async (e) => {
            e.preventDefault();
            if (!nickname.trim() || !role) return;
            const { data } = await supabase.auth.getUser();
            if (!data.user) return;
            const { error: saveError } = await supabase.from("profiles").update({
              nickname: nickname.trim(),
              role,
            }).eq("id", data.user.id);
            if (saveError) {
              setError(t("signup.fail"));
              return;
            }
            setSaved(true);
            setError(null);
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
            <span>{t("acct.email")}</span><span>{email || "Google"}</span>
          </div>
          <div className="flex justify-between text-sm text-zinc-400">
            <span>{t("acct.method")}</span><span>Google</span>
          </div>
          {saved ? <p className="text-sm text-emerald-300">{t("acct.saved")}</p> : null}
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
          <div className="flex flex-wrap gap-2 pt-2">
            <button type="submit" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950">
              {t("acct.save")}
            </button>
            <button
              type="button"
              className="rounded-full bg-white/10 px-4 py-2 text-sm"
              onClick={async () => {
                await supabase.auth.signOut();
                router.push("/");
              }}
            >
              {t("acct.out")}
            </button>
            <button
              type="button"
              className="rounded-full px-4 py-2 text-sm text-red-300"
              onClick={async () => {
                if (!confirm(t("acct.delQ"))) return;
                const { data } = await supabase.auth.getUser();
                if (!data.user) return;
                const { error: delError } = await supabase.from("profiles").delete().eq("id", data.user.id);
                if (delError) {
                  setError(t("acct.delFail"));
                  return;
                }
                await supabase.auth.signOut();
                router.push("/");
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
