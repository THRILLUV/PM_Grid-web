"use client";

import { Suspense } from "react";
import Link from "next/link";
import { Blobs } from "../../components/Blobs";
import { GlassCard } from "../../components/GlassCard";
import { LoginForm } from "./LoginForm";
import { LangSwitch, useI18n } from "../../lib/i18n";

export default function LoginPage() {
  const { t } = useI18n();
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <Blobs />
      <header className="relative z-10 flex items-center justify-center gap-3 py-7">
        <Link href="/" className="text-sm font-semibold">PM Grid</Link>
        <LangSwitch />
      </header>
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-20">
        <div className="w-full max-w-sm">
          <GlassCard>
            <div className="text-center">
              <h1 className="text-xl font-semibold">{t("login.title")}</h1>
              <p className="mt-2 text-sm text-zinc-400">{t("login.sub")}</p>
            </div>
            <div className="mt-6">
              <Suspense>
                <LoginForm />
              </Suspense>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
