"use server";

import { planServiceRoleInsert } from "./boards";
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
  const plan = planServiceRoleInsert(userData.user?.id, input);

  if (!plan.ok) {
    return {
      data: null,
      error:
        plan.error === "unauthenticated"
          ? (userError?.message ?? "unauthenticated")
          : plan.error,
    };
  }

  const admin = createServiceRoleClient();
  if (!admin) {
    return { data: null, error: "service_role_missing" };
  }

  const adminInsert = await admin
    .from("boards")
    .insert(plan.payload)
    .select(BOARD_SELECT)
    .single();

  if (adminInsert.error || !adminInsert.data) {
    return { data: null, error: adminInsert.error?.message ?? null };
  }
  if (adminInsert.data.owner_id !== plan.payload.owner_id) {
    return { data: null, error: "owner_mismatch" };
  }
  return { data: adminInsert.data, error: null };
}
