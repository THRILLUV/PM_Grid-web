"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Blobs } from "../../../components/Blobs";
import { GlassCard } from "../../../components/GlassCard";
import { LangSwitch, useI18n } from "../../../lib/i18n";
import { canvasWorkspacePath } from "../../../lib/canvas";
import { isCompleteProfile } from "../../../lib/profile";
import { createClient } from "../../../lib/supabase/client";

type Preview = {
  board_id: string;
  board_title: string;
  expires_at: string;
  expired: boolean;
};

export default function InvitePage() {
  const params = useParams<{ token: string }>();
  const token = decodeURIComponent(params.token ?? "");
  const router = useRouter();
  const { t, lang } = useI18n();
  const supabase = useMemo(() => createClient(), []);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error: previewError } = await supabase.rpc("preview_board_invite", {
        p_token: token,
      });
      if (cancelled) return;
      if (previewError || !data?.[0]) {
        setError(t("invite.missing"));
        return;
      }
      setPreview(data[0]);
      if (data[0].expired) setError(t("invite.expired"));
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, t, token]);

  async function join() {
    setBusy(true);
    setError(null);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      router.replace(`/login?next=${encodeURIComponent(`/invite/${token}`)}`);
      return;
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("nickname, role")
      .eq("id", userData.user.id)
      .maybeSingle();
    if (!isCompleteProfile(profile)) {
      router.replace(`/signup?next=${encodeURIComponent(`/invite/${token}`)}`);
      return;
    }
    const { data, error: joinError } = await supabase.rpc("join_board_invite", {
      p_token: token,
    });
    setBusy(false);
    if (joinError || !data) {
      setError(t("invite.fail"));
      return;
    }
    router.replace(canvasWorkspacePath(data));
  }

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
            <h1 className="text-center text-xl font-semibold">{t("invite.title")}</h1>
            {preview ? (
              <p className="mt-2 text-center text-sm text-zinc-300">{preview.board_title}</p>
            ) : null}
            {preview ? (
              <p className="mt-1 text-center text-xs text-zinc-500">
                {t("invite.expires")}: {new Date(preview.expires_at).toLocaleDateString(lang === "ko" ? "ko" : "en")}
              </p>
            ) : null}
            {error ? <p className="mt-4 text-center text-sm text-red-300">{error}</p> : null}
            <button
              type="button"
              disabled={busy || !preview || preview.expired}
              onClick={() => void join()}
              className="mt-6 h-11 w-full rounded-xl bg-white text-sm font-semibold text-zinc-950 disabled:opacity-40"
            >
              {t("invite.join")}
            </button>
            <Link href="/" className="mt-4 block text-center text-sm text-zinc-500">
              {t("login.back")}
            </Link>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
