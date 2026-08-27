"use server";

import {
  planServiceRoleFallback,
  planUserClientInsert,
} from "./boards";
import type { BoardKind } from "./supabase/database.types";
import { createClient } from "./supabase/server";
import { createServiceRoleClient } from "./supabase/service-role";

const BOARD_SELECT = "id, title, kind, owner_id, updated_at";

export async function createBoardAction(input: {
  title: string;
  kind: BoardKind;
}) {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const userPlan = planUserClientInsert(userData.user?.id, input);

  if (!userPlan.ok) {
    return {
      data: null,
      error:
        userPlan.error === "unauthenticated"
          ? (userError?.message ?? "unauthenticated")
          : userPlan.error,
    };
  }

  const userInsert = await supabase
    .from("boards")
    .insert(userPlan.payload)
    .select(BOARD_SELECT)
    .single();

  if (userInsert.data && userInsert.data.owner_id === userPlan.payload.owner_id) {
    return { data: userInsert.data, error: null };
  }

  const fallback = planServiceRoleFallback({
    confirmedUserId: userPlan.payload.owner_id,
    userClientError: userInsert.error?.message,
    input,
  });

  if (!fallback.ok) {
    return { data: null, error: userInsert.error?.message ?? null };
  }

  const admin = createServiceRoleClient();
  if (!admin) {
    return { data: null, error: userInsert.error?.message ?? "service_role_missing" };
  }

  const adminInsert = await admin
    .from("boards")
    .insert(fallback.payload)
    .select(BOARD_SELECT)
    .single();

  if (adminInsert.error || !adminInsert.data) {
    return { data: null, error: adminInsert.error?.message ?? null };
  }
  if (adminInsert.data.owner_id !== fallback.payload.owner_id) {
    return { data: null, error: "owner_mismatch" };
  }
  return { data: adminInsert.data, error: null };
}
