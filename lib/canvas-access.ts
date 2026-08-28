import { planCanvasAccess } from "./canvas-sync";
import { createClient } from "./supabase/server";
import { createServiceRoleClient } from "./supabase/service-role";
import type { Json } from "./supabase/database.types";

type AccessError = {
  ok: false;
  status: number;
  error: "unauthenticated" | "forbidden" | "service_role_missing" | "not_found";
};

type AccessOk = {
  ok: true;
  userId: string;
  userClient: Awaited<ReturnType<typeof createClient>>;
  admin: ReturnType<typeof createServiceRoleClient>;
};

export async function openCanvasAccess(boardId: string): Promise<AccessOk | AccessError> {
  const userClient = await createClient();
  const { data: userData } = await userClient.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) {
    return { ok: false, status: 401, error: "unauthenticated" };
  }

  const userMember = await userClient
    .from("board_members")
    .select("user_id")
    .eq("board_id", boardId)
    .eq("user_id", userId)
    .maybeSingle();

  let isMember = Boolean(userMember.data);
  let admin = createServiceRoleClient();

  if (!isMember) {
    if (!admin) {
      return {
        ok: false,
        status: userMember.error ? 503 : 403,
        error: userMember.error ? "service_role_missing" : "forbidden",
      };
    }
    const adminMember = await admin
      .from("board_members")
      .select("user_id")
      .eq("board_id", boardId)
      .eq("user_id", userId)
      .maybeSingle();
    isMember = Boolean(adminMember.data);
  }

  const plan = planCanvasAccess({
    userId,
    isMember,
    userClientOk: Boolean(userMember.data) && !userMember.error,
  });
  if (!plan.ok) {
    return { ok: false, status: 403, error: "forbidden" };
  }
  if (plan.useServiceRole && !admin) {
    admin = createServiceRoleClient();
    if (!admin) {
      return { ok: false, status: 503, error: "service_role_missing" };
    }
  }

  return { ok: true, userId, userClient, admin };
}

export async function readBoardCanvas(boardId: string) {
  const access = await openCanvasAccess(boardId);
  if (!access.ok) return access;

  const userRead = await access.userClient
    .from("boards")
    .select("canvas")
    .eq("id", boardId)
    .maybeSingle();
  if (userRead.data) {
    return { ok: true as const, canvas: (userRead.data.canvas ?? {}) as Json };
  }

  if (!access.admin) {
    return { ok: false as const, status: 503, error: "service_role_missing" as const };
  }
  const adminRead = await access.admin
    .from("boards")
    .select("canvas")
    .eq("id", boardId)
    .maybeSingle();
  if (!adminRead.data) {
    return { ok: false as const, status: 404, error: "not_found" as const };
  }
  return { ok: true as const, canvas: (adminRead.data.canvas ?? {}) as Json };
}

export async function writeBoardCanvas(boardId: string, canvas: Json) {
  const access = await openCanvasAccess(boardId);
  if (!access.ok) return access;

  const userWrite = await access.userClient
    .from("boards")
    .update({ canvas })
    .eq("id", boardId)
    .select("id")
    .maybeSingle();
  if (userWrite.data) {
    return { ok: true as const };
  }

  if (!access.admin) {
    return { ok: false as const, status: 503, error: "service_role_missing" as const };
  }
  const adminWrite = await access.admin
    .from("boards")
    .update({ canvas })
    .eq("id", boardId)
    .select("id")
    .maybeSingle();
  if (!adminWrite.data) {
    return { ok: false as const, status: 404, error: "not_found" as const };
  }
  return { ok: true as const };
}
