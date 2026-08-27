"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Blobs } from "../../components/Blobs";
import { GlassCard } from "../../components/GlassCard";
import { LangSwitch, useI18n } from "../../lib/i18n";
import { PROFILE_KEY, ROLES, type RoleId } from "../../lib/messages";

export default function SignupPage() {
  const router = useRouter();
  const { t, roleLabel } = useI18n();
  const [nickname, setNickname] = useState("");
  const [role, setRole] = useState<RoleId | "">("");
  const ready = useMemo(() => Boolean(nickname.trim() && role), [nickname, role]);

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <Blobs />
      <header className="relative z-10 flex items-center justify-center gap-3 py-7">
        <Link href="/" className="text-sm font-semibold">PM Grid</Link>
        <LangSwitch />
      </header>
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-20">
        <div className="w-full max-w-md">
          <GlassCard>
            <h1 className="text-center text-xl font-semibold">{t("signup.title")}</h1>
            <p className="mt-2 text-center text-sm text-zinc-400">{t("signup.sub")}</p>
            <form
              className="mt-6 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!ready) return;
                localStorage.setItem(
                  PROFILE_KEY,
                  JSON.stringify({ nickname: nickname.trim(), role }),
                );
                router.push("/app");
              }}
            >
              <label className="block text-left text-xs text-zinc-500">
                {t("signup.nick")}
                <input
                  value={nickname}
                  maxLength={20}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={t("signup.nick.ph")}
                  className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-black/30 px-3 text-sm text-white"
                />
              </label>
              <fieldset className="text-left">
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
                        onChange={() => setRole(item.id)}
                      />
                      {roleLabel(item.id)}
                    </label>
                  ))}
                </div>
              </fieldset>
              <button
                type="submit"
                disabled={!ready}
                className="h-11 w-full rounded-xl bg-white text-sm font-semibold text-zinc-950 disabled:opacity-40"
              >
                {t("signup.enter")}
              </button>
            </form>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
