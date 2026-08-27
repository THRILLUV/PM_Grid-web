"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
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
const listeners = new Set<() => void>();

function readLang(): Lang {
  const saved = localStorage.getItem(LANG_KEY);
  return saved === "en" || saved === "ko" ? saved : "ko";
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => "ko" as Lang);

  const value = useMemo<I18n>(() => {
    const setLang = (next: Lang) => {
      localStorage.setItem(LANG_KEY, next);
      document.documentElement.lang = next;
      listeners.forEach((listener) => listener());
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
