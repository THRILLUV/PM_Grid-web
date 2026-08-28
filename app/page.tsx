"use client";

import Link from "next/link";
import { Blobs } from "../components/Blobs";
import { GlassCard } from "../components/GlassCard";
import { Pricing } from "../components/Pricing";
import { SiteNav } from "../components/SiteNav";
import { useI18n } from "../lib/i18n";
import { useSignedIn } from "../lib/signed-in";

export default function Home() {
  const { t } = useI18n();
  const signedIn = useSignedIn();
  const tiles = [
    { t: t("tile.flow"), d: t("tile.flow.d") },
    { t: t("tile.story"), d: t("tile.story.d") },
    { t: t("tile.ia"), d: t("tile.ia.d") },
    { t: t("tile.screen"), d: t("tile.screen.d") },
  ];
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Blobs />
      <SiteNav />
      <main className="relative mx-auto max-w-5xl px-6 pb-16 pt-24 text-center">
        <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">
          {t("hero.title1")}
          <br />
          {t("hero.title2")}
        </h1>
        <p className="mx-auto mt-5 max-w-sm text-base leading-7 text-zinc-400">
          {t("hero.sub")}
        </p>
        <div className="mt-8 min-h-16">
          {signedIn ? (
            <Link
              href="/app"
              className="inline-block rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200"
            >
              {t("hero.workspace")}
            </Link>
          ) : signedIn === false ? (
            <>
              <Link
                href="/signup"
                className="inline-block rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200"
              >
                {t("nav.signup")}
              </Link>
              <p className="mt-4">
                <Link href="/login?next=/app" className="text-sm text-zinc-400 hover:text-zinc-200">
                  {t("signup.hasAccount")}
                </Link>
              </p>
            </>
          ) : null}
        </div>
        <section className="mx-auto mt-20 grid max-w-3xl gap-4 text-left sm:grid-cols-2">
          {tiles.map((item) => (
            <GlassCard key={item.t}>
              <h2 className="text-base font-semibold">{item.t}</h2>
              <p className="mt-2 text-sm text-zinc-400">{item.d}</p>
            </GlassCard>
          ))}
        </section>
        <Pricing signedIn={signedIn} />
      </main>
      <footer className="relative flex justify-center gap-5 pb-10 text-sm text-zinc-500">
        <Link href="/legal/terms">{t("nav.terms")}</Link>
        <Link href="/legal/privacy">{t("nav.privacy")}</Link>
        <a href="https://github.com/THRILLUV/PM_Grid">{t("nav.github")}</a>
      </footer>
    </div>
  );
}
