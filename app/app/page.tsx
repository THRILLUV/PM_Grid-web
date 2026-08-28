"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Blobs } from "../../components/Blobs";
import { BoardHome } from "../../components/BoardHome";
import { LangSwitch, useI18n } from "../../lib/i18n";
import { canvasWorkspacePath } from "../../lib/canvas";
import { isCompleteProfile } from "../../lib/profile";
import { createClient } from "../../lib/supabase/client";

function AppShell() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, roleLabel } = useI18n();
  const supabase = useMemo(() => createClient(), []);
  const [nickname, setNickname] = useState<string | null>(null);
  const [roleLabelText, setRoleLabelText] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const boardId = searchParams.get("board");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.replace("/login?next=/app");
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("nickname, role")
        .eq("id", data.user.id)
        .maybeSingle();
      if (cancelled) return;
      if (!isCompleteProfile(profile)) {
        router.replace("/signup?next=/app");
        return;
      }
      setUserId(data.user.id);
      setNickname(profile.nickname);
      setRoleLabelText(roleLabel(profile.role));
    })();
    return () => {
      cancelled = true;
    };
  }, [roleLabel, router, supabase]);

  useEffect(() => {
    if (!userId || !boardId) return;
    router.replace(canvasWorkspacePath(boardId));
  }, [boardId, router, userId]);

  if (!userId || !nickname || boardId) return null;

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Blobs />
      <header className="sticky top-0 z-30 px-4 pt-4">
        <nav className="glass mx-auto flex max-w-5xl items-center justify-between rounded-full px-4 py-2.5">
          <Link href="/app" className="text-sm font-semibold">PM Grid</Link>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <Link href="/settings" className="rounded-full px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/10">
              {nickname}
            </Link>
          </div>
        </nav>
      </header>
      <main className="relative mx-auto max-w-5xl px-6 pb-24 pt-14">
        <h1 className="text-2xl font-semibold">{t("app.title")}</h1>
        <p className="mt-2 text-sm text-zinc-400">{roleLabelText}</p>
        <div className="mt-8">
          <BoardHome userId={userId} />
        </div>
      </main>
    </div>
  );
}

export default function AppHome() {
  return (
    <Suspense>
      <AppShell />
    </Suspense>
  );
}
