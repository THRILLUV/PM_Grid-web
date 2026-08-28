"use client";

import Link from "next/link";
import { LangSwitch, useI18n } from "../lib/i18n";
import { useSignedIn } from "../lib/signed-in";

export function SiteNav({ cta = true }: { cta?: boolean }) {
  const { t } = useI18n();
  const signedIn = useSignedIn();
  return (
    <header className="sticky top-0 z-30 px-4 pt-4">
      <nav className="glass mx-auto flex max-w-5xl items-center justify-between rounded-full px-4 py-2.5">
        <Link href="/" className="text-sm font-semibold tracking-tight">
          PM Grid
        </Link>
        <div className="flex items-center gap-2">
          <LangSwitch />
          {cta ? (
            signedIn ? (
              <Link
                href="/app"
                className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-zinc-950 hover:bg-zinc-200"
              >
                {t("hero.workspace")}
              </Link>
            ) : (
              <Link
                href="/login?next=/app"
                className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-zinc-950 hover:bg-zinc-200"
              >
                {t("nav.login")}
              </Link>
            )
          ) : null}
        </div>
      </nav>
    </header>
  );
}
