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
      mode: "user-client" | "service-role";
      payload: CreatedBoardPayload;
    };

export function isBoardsRlsDenied(message: string | null | undefined) {
  const text = message ?? "";
  return text.includes("row-level security policy") && text.includes("boards");
}

export function planUserClientInsert(
  sessionUserId: string | null | undefined,
  input: CreateBoardInput,
): BoardInsertPlan {
  const prepared = createBoardFromSession(sessionUserId, input);
  if (!prepared.ok) {
    return { ok: false, error: prepared.error, insert: false };
  }
  return {
    ok: true,
    insert: true,
    mode: "user-client",
    payload: prepared.payload,
  };
}

export function planServiceRoleFallback(args: {
  confirmedUserId: string | null | undefined;
  userClientError: string | null | undefined;
  input: CreateBoardInput;
}): BoardInsertPlan {
  if (!args.confirmedUserId || !isBoardsRlsDenied(args.userClientError)) {
    return { ok: false, error: "unauthenticated", insert: false };
  }
  const prepared = createBoardFromSession(args.confirmedUserId, args.input);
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
