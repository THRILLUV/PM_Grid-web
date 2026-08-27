"use client";

import Link from "next/link";
import { SiteNav } from "./SiteNav";
import { useI18n } from "../lib/i18n";
import type { MsgKey } from "../lib/messages";

export function LegalPage({
  title,
  lead,
  sections,
}: {
  title: MsgKey;
  lead: MsgKey;
  sections: readonly (readonly [MsgKey, MsgKey])[];
}) {
  const { t } = useI18n();
  return (
    <div className="min-h-dvh">
      <SiteNav />
      <article className="mx-auto max-w-2xl px-6 py-16 text-sm leading-7 text-zinc-300">
        <h1 className="text-2xl font-semibold text-white">{t(title)}</h1>
        <p className="mt-6">{t(lead)}</p>
        {sections.map(([heading, body]) => (
          <section key={heading} className="mt-8">
            <h2 className="text-base font-semibold text-white">{t(heading)}</h2>
            <p className="mt-3 whitespace-pre-line">{t(body)}</p>
          </section>
        ))}
        <Link href="/" className="mt-10 inline-block text-sky-200">{t("login.back")}</Link>
      </article>
    </div>
  );
}
