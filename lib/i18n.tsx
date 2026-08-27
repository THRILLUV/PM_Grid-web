"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  LANG_KEY,
  ROLES,
  messages,
  type Lang,
  type MsgKey,
  type RoleId,
} from "./messages";

type I18n = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MsgKey) => string;
  roleLabel: (id: RoleId) => string;
};

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ko");

  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY);
    // Sync from storage after mount; server render stays ko.
    if (saved === "en" || saved === "ko") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate saved lang
      setLangState(saved);
    }
  }, []);

  const value = useMemo<I18n>(() => {
    const setLang = (next: Lang) => {
      localStorage.setItem(LANG_KEY, next);
      setLangState(next);
      document.documentElement.lang = next;
    };
    return {
      lang,
      setLang,
      t: (key) => messages[lang][key] || key,
      roleLabel: (id) => {
        const row = ROLES.find((r) => r.id === id);
        return row ? row[lang] : id;
      },
    };
  }, [lang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n needs I18nProvider");
  return ctx;
}

export function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex overflow-hidden rounded-full border border-white/15 text-xs">
      <button
        type="button"
        className={`px-2.5 py-1 ${lang === "ko" ? "bg-white text-zinc-950" : "text-zinc-400"}`}
        onClick={() => setLang("ko")}
      >
        KO
      </button>
      <button
        type="button"
        className={`px-2.5 py-1 ${lang === "en" ? "bg-white text-zinc-950" : "text-zinc-400"}`}
        onClick={() => setLang("en")}
      >
        EN
      </button>
    </div>
  );
}
