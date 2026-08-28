import { isBoardId, parseCanvasBody } from "../../../../../lib/canvas-sync";
import { readBoardCanvas, writeBoardCanvas } from "../../../../../lib/canvas-access";
import type { Json } from "../../../../../lib/supabase/database.types";

type RouteCtx = { params: Promise<{ boardId: string }> };

export async function GET(_request: Request, ctx: RouteCtx) {
  const { boardId } = await ctx.params;
  if (!isBoardId(boardId)) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const result = await readBoardCanvas(boardId);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }
  return Response.json({ canvas: result.canvas });
}

export async function PUT(request: Request, ctx: RouteCtx) {
  const { boardId } = await ctx.params;
  if (!isBoardId(boardId)) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const parsed = parseCanvasBody(body);
  if (!parsed.ok) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const result = await writeBoardCanvas(boardId, parsed.canvas as Json);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }
  return Response.json({ ok: true });
}
