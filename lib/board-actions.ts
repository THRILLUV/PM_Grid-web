"use server";

import { createBoardFromSession } from "./boards";
import { sessionAccessToken } from "./session-token";
import type { BoardKind } from "./supabase/database.types";
import { createClient } from "./supabase/server";
import { createUserInsertClient } from "./supabase/user-client";

export async function createBoardAction(input: {
  title: string;
  kind: BoardKind;
}) {
  const cookieClient = await createClient();
  const { data: sessionData, error: sessionError } =
    await cookieClient.auth.getSession();
  const accessToken = sessionAccessToken(sessionData.session);

  if (!accessToken) {
    return {
      data: null,
      error: sessionError?.message ?? "unauthenticated",
    };
  }

  const { data: userData, error: userError } =
    await cookieClient.auth.getUser(accessToken);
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

  const supabase = createUserInsertClient(accessToken);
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
