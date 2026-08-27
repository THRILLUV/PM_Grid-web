"use server";

import { createBoardFromSession } from "./boards";
import type { BoardKind } from "./supabase/database.types";
import { createClient } from "./supabase/server";

export async function createBoardAction(input: {
  title: string;
  kind: BoardKind;
}) {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const prepared = createBoardFromSession(userData.user?.id, input);

  if (!prepared.ok) {
    return {
      data: null,
      error:
        prepared.error === "unauthenticated"
          ? (userError?.message ?? "unauthenticated")
          : prepared.error,
    };
  }

  const { data, error } = await supabase
    .from("boards")
    .insert(prepared.payload)
    .select("id, title, kind, owner_id, updated_at")
    .single();

  if (error || !data) {
    return { data: null, error: error?.message ?? null };
  }
  if (data.owner_id !== prepared.payload.owner_id) {
    return { data: null, error: "owner_mismatch" };
  }
  return { data, error: null };
}
