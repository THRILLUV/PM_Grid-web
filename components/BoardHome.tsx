"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BoardCanvas } from "./BoardCanvas";
import { createBoardAction } from "../lib/board-actions";
import { useI18n } from "../lib/i18n";
import { DEFAULT_INVITE_DAYS, type InviteDayOption } from "../lib/invites";
import { invitePath } from "../lib/paths";
import { createClient } from "../lib/supabase/client";
import type { BoardKind } from "../lib/supabase/database.types";

type Board = {
  id: string;
  title: string;
  kind: BoardKind;
  owner_id: string;
  updated_at: string;
};

type Member = {
  user_id: string;
  permission: string;
  nickname: string | null;
  email: string | null;
};

function BoardList({
  items,
  selectedId,
  onSelect,
  empty,
  personalLabel,
  teamLabel,
}: {
  items: Board[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  empty: string;
  personalLabel: string;
  teamLabel: string;
}) {
  if (!items.length) {
    return <p className="mt-2 text-sm text-zinc-500">{empty}</p>;
  }
  return (
    <ul className="mt-3 space-y-2">
      {items.map((board) => (
        <li key={board.id}>
          <button
            type="button"
            onClick={() => onSelect(board.id)}
            className={`w-full rounded-2xl px-3 py-2 text-left text-sm ${
              selectedId === board.id ? "bg-white/15" : "bg-white/5 hover:bg-white/10"
            }`}
          >
            <span className="block font-medium">{board.title}</span>
            <span className="text-xs text-zinc-500">
              {board.kind === "team" ? teamLabel : personalLabel}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function BoardHome({
  userId,
  initialBoardId,
}: {
  userId: string;
  initialBoardId?: string | null;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [title, setTitle] = useState("");
  const [boards, setBoards] = useState<Board[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(initialBoardId ?? null);
  const [members, setMembers] = useState<Member[]>([]);
  const [inviteDays, setInviteDays] = useState<InviteDayOption>(DEFAULT_INVITE_DAYS);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = boards.find((board) => board.id === selectedId) ?? null;
  const personal = boards.filter((board) => board.kind === "personal");
  const team = boards.filter((board) => board.kind === "team");
  const recent = boards.slice(0, 8);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error: loadError } = await supabase
        .from("boards")
        .select("id, title, kind, owner_id, updated_at")
        .order("updated_at", { ascending: false });
      if (cancelled) return;
      if (loadError) {
        setError(t("app.fail"));
        return;
      }
      setBoards((data ?? []) as Board[]);
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, t]);

  useEffect(() => {
    if (!selectedId) return;
    const board = boards.find((item) => item.id === selectedId);
    if (board?.kind !== "team") return;
    let cancelled = false;
    (async () => {
      const { data: rows, error: loadError } = await supabase
        .from("board_members")
        .select("user_id, permission")
        .eq("board_id", selectedId);
      if (cancelled) return;
      if (loadError || !rows) {
        setMembers([]);
        return;
      }
      const ids = rows.map((row) => row.user_id);
      const { data: profiles } = ids.length
        ? await supabase.from("profiles").select("id, nickname, email").in("id", ids)
        : { data: [] };
      if (cancelled) return;
      const byId = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
      setMembers(
        rows.map((row) => ({
          user_id: row.user_id,
          permission: row.permission,
          nickname: byId.get(row.user_id)?.nickname ?? null,
          email: byId.get(row.user_id)?.email ?? null,
        })),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [boards, selectedId, supabase]);

  async function createBoard(kind: BoardKind) {
    setBusy(true);
    setError(null);
    const fallback = kind === "team" ? t("app.teamBoard") : t("app.myBoard");
    const { data, error: createError } = await createBoardAction({
      title: title.trim() || fallback,
      kind,
    });
    setBusy(false);
    if (createError || !data) {
      setError(
        createError ? `${t("app.createFail")} ${createError}` : t("app.createFail"),
      );
      return;
    }
    setTitle("");
    setSelectedId(data.id);
    setInviteUrl(null);
    setBoards((current) => [data as Board, ...current.filter((board) => board.id !== data.id)]);
    router.replace(`/app?board=${data.id}`, { scroll: false });
  }

  async function createInvite() {
    if (!selected || selected.kind !== "team") return;
    setBusy(true);
    setError(null);
    const { data, error: inviteError } = await supabase.rpc("create_board_invite", {
      p_board_id: selected.id,
      p_days: inviteDays,
    });
    setBusy(false);
    if (inviteError || !data?.[0]?.token) {
      setError(t("app.inviteFail"));
      return;
    }
    setInviteUrl(`${window.location.origin}${invitePath(data[0].token)}`);
    setCopied(false);
  }

  async function kick(memberId: string) {
    if (!selected) return;
    if (!confirm(t("app.kickQ"))) return;
    setBusy(true);
    setError(null);
    const { error: kickError } = await supabase.rpc("kick_board_member", {
      p_board_id: selected.id,
      p_member_id: memberId,
    });
    setBusy(false);
    if (kickError) {
      setError(t("app.kickFail"));
      return;
    }
    setMembers((current) => current.filter((member) => member.user_id !== memberId));
  }

  const listProps = {
    selectedId,
    onSelect: (id: string) => {
      setSelectedId(id);
      setInviteUrl(null);
      setCopied(false);
      router.replace(`/app?board=${id}`, { scroll: false });
    },
    empty: t("app.none"),
    personalLabel: t("app.personal"),
    teamLabel: t("app.team"),
  };

  return (
    <div className="space-y-8">
      <form
        className="glass rounded-3xl p-5"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <label className="block text-xs text-zinc-500">
          {t("app.titlePh")}
          <input
            value={title}
            maxLength={80}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t("app.titlePh")}
            className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-black/30 px-3 text-sm text-white"
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void createBoard("personal")}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-40"
          >
            {t("app.createPersonal")}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void createBoard("team")}
            className="rounded-full bg-white/10 px-4 py-2 text-sm disabled:opacity-40"
          >
            {t("app.createTeam")}
          </button>
        </div>
      </form>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      <section className="glass rounded-3xl p-6">
        <p className="text-xs text-zinc-500">{t("app.recent")}</p>
        <BoardList items={recent} {...listProps} />
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="glass rounded-3xl p-6">
          <p className="text-xs text-zinc-500">{t("app.personal")}</p>
          <h2 className="mt-2 text-lg font-semibold">{t("app.myBoard")}</h2>
          <BoardList items={personal} {...listProps} />
        </section>
        <section className="glass rounded-3xl p-6">
          <p className="text-xs text-zinc-500">{t("app.team")}</p>
          <h2 className="mt-2 text-lg font-semibold">{t("app.teamBoard")}</h2>
          <BoardList items={team} {...listProps} />
        </section>
      </div>

      {selected ? (
        <section className="glass rounded-3xl p-6">
          <p className="text-xs text-zinc-500">{t("app.canvas")}</p>
          <h2 className="mt-2 text-lg font-semibold">{selected.title}</h2>
          <p className="mt-2 text-xs text-zinc-500">
            {t("tile.flow")} / {t("tile.story")} / {t("tile.ia")} / {t("tile.screen")}
          </p>
          <BoardCanvas boardId={selected.id} title={t("app.canvas")} />
        </section>
      ) : null}

      {selected?.kind === "team" ? (
        <section className="glass rounded-3xl p-6">
          <p className="text-xs text-zinc-500">{t("app.teamCode")}</p>
          <h2 className="mt-2 text-lg font-semibold">{selected.title}</h2>
          {selected.owner_id === userId ? (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="text-sm text-zinc-400">
                {t("app.inviteDays")}
                <select
                  value={inviteDays}
                  onChange={(event) => setInviteDays(Number(event.target.value) as InviteDayOption)}
                  className="ml-2 rounded-lg border border-white/15 bg-black/30 px-2 py-1 text-sm text-white"
                >
                  <option value={7}>{t("app.days7")}</option>
                  <option value={14}>{t("app.days14")}</option>
                </select>
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() => void createInvite()}
                className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-40"
              >
                {t("app.invite")}
              </button>
            </div>
          ) : null}
          {inviteUrl ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <code className="break-all text-sky-200">{inviteUrl}</code>
              <button
                type="button"
                className="rounded-full bg-white/10 px-3 py-1"
                onClick={async () => {
                  await navigator.clipboard.writeText(inviteUrl);
                  setCopied(true);
                }}
              >
                {copied ? t("app.copied") : t("app.copy")}
              </button>
            </div>
          ) : null}
          <h3 className="mt-6 text-sm font-semibold">{t("app.members")}</h3>
          <ul className="mt-3 space-y-2">
            {members.map((member) => (
              <li key={member.user_id} className="flex items-center justify-between gap-3 text-sm">
                <span>
                  {member.nickname || member.email || member.user_id}
                  {member.user_id === userId ? ` (${t("app.you")})` : ""}
                  <span className="ml-2 text-xs text-zinc-500">
                    {member.permission === "owner" ? t("app.owner") : t("app.edit")}
                  </span>
                </span>
                {selected.owner_id === userId && member.user_id !== userId ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void kick(member.user_id)}
                    className="text-red-300 disabled:opacity-40"
                  >
                    {t("app.kick")}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
