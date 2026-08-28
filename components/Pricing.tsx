import Link from "next/link";
import { GlassCard } from "./GlassCard";
import { useI18n } from "../lib/i18n";

export function Pricing({ signedIn = false }: { signedIn?: boolean | null }) {
  const { t } = useI18n();
  return (
    <section className="mx-auto mt-16 grid max-w-3xl gap-4 text-left sm:grid-cols-2">
      <GlassCard>
        <p className="text-xs text-zinc-500">{t("price.free")}</p>
        <h2 className="mt-2 text-2xl font-semibold">{t("price.free")}</h2>
        <p className="mt-2 text-sm text-zinc-400">{t("price.free.d")}</p>
        {signedIn ? (
          <Link
            href="/app"
            className="mt-6 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200"
          >
            {t("hero.workspace")}
          </Link>
        ) : signedIn === false ? (
          <Link
            href="/signup"
            className="mt-6 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200"
          >
            {t("nav.signup")}
          </Link>
        ) : null}
      </GlassCard>
      <GlassCard>
        <p className="text-xs text-zinc-500">{t("price.pro")}</p>
        <h2 className="mt-2 text-2xl font-semibold">{t("price.pro")}</h2>
        <p className="mt-2 text-sm text-zinc-400">{t("price.pro.d")}</p>
        <button
          type="button"
          disabled
          className="mt-6 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-zinc-400 disabled:cursor-not-allowed"
        >
          {t("price.soon")}
        </button>
      </GlassCard>
    </section>
  );
}
