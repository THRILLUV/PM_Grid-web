import { CANVAS_SOURCE_URL } from "../../lib/canvas";
import { injectCanvasBridge } from "../../lib/canvas-sync";
import { createClient } from "../../lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return new Response("unauthenticated", { status: 401 });
  }

  const upstream = await fetch(CANVAS_SOURCE_URL, {
    next: { revalidate: 300 },
    headers: { Accept: "text/html" },
  });
  if (!upstream.ok) {
    return new Response("canvas_unavailable", { status: 502 });
  }

  return new Response(injectCanvasBridge(await upstream.text()), {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
    },
  });
}
