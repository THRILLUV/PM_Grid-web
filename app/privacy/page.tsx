"use client";
import Link from "next/link";
import { SiteNav } from "../../components/SiteNav";
import { useI18n } from "../../lib/i18n";

export default function PrivacyPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-dvh">
      <SiteNav />
      <article className="mx-auto max-w-2xl px-6 py-16 text-sm leading-7 text-zinc-300">
        <h1 className="text-2xl font-semibold text-white">{t("privacy.title")}</h1>
        <p className="mt-6">{t("privacy.p1")}</p>
        <p className="mt-4">{t("privacy.p2")}</p>
        <p className="mt-4">{t("privacy.p3")}</p>
        <Link href="/" className="mt-10 inline-block text-sky-200">{t("login.back")}</Link>
      </article>
    </div>
  );
}
