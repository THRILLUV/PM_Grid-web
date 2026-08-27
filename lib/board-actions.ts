"use server";

import { boardCreatePayload } from "./boards";
import type { BoardKind } from "./supabase/database.types";
import { createClient } from "./supabase/server";

function isBoardKind(value: string): value is BoardKind {
  return value === "personal" || value === "team";
}

export async function createBoardAction(input: {
  title: string;
  kind: BoardKind;
}) {
  if (!isBoardKind(input.kind)) {
    return { data: null, error: null };
  }
  const title = input.title.trim();
  if (title.length < 1 || title.length > 80) {
    return { data: null, error: null };
  }

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { data: null, error: userError?.message ?? null };
  }

  const { data, error } = await supabase
    .from("boards")
    .insert(boardCreatePayload(userData.user.id, title, input.kind))
    .select("id, title, kind, owner_id, updated_at")
    .single();

  if (error || !data) {
    return { data: null, error: error?.message ?? null };
  }
  return { data, error: null };
}
