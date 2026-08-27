import type { BoardKind } from "./supabase/database.types";

export type CreateBoardInput = {
  title: string;
  kind: string;
  owner_id?: string;
};

export type CreatedBoardPayload = {
  title: string;
  kind: BoardKind;
  owner_id: string;
  canvas: Record<string, never>;
};

export type CreateBoardFromSessionResult =
  | { ok: true; payload: CreatedBoardPayload }
  | { ok: false; error: "unauthenticated" | "invalid" };

export function createBoardFromSession(
  sessionUserId: string | null | undefined,
  input: CreateBoardInput,
): CreateBoardFromSessionResult {
  if (!sessionUserId) {
    return { ok: false, error: "unauthenticated" };
  }
  if (input.kind !== "personal" && input.kind !== "team") {
    return { ok: false, error: "invalid" };
  }
  const title = input.title.trim();
  if (title.length < 1 || title.length > 80) {
    return { ok: false, error: "invalid" };
  }
  return {
    ok: true,
    payload: {
      title,
      kind: input.kind,
      owner_id: sessionUserId,
      canvas: {},
    },
  };
}

export type BoardInsertPlan =
  | { ok: false; error: "unauthenticated" | "invalid"; insert: false }
  | {
      ok: true;
      insert: true;
      mode: "service-role";
      payload: CreatedBoardPayload;
    };

export function planServiceRoleInsert(
  confirmedUserId: string | null | undefined,
  input: CreateBoardInput,
): BoardInsertPlan {
  const prepared = createBoardFromSession(confirmedUserId, input);
  if (!prepared.ok) {
    return { ok: false, error: prepared.error, insert: false };
  }
  return {
    ok: true,
    insert: true,
    mode: "service-role",
    payload: prepared.payload,
  };
}
