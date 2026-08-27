import type { BoardKind } from "./supabase/database.types";

export function boardCreatePayload(
  ownerId: string,
  title: string,
  kind: BoardKind,
) {
  return {
    title,
    kind,
    owner_id: ownerId,
    canvas: {},
  };
}
