import { NextResponse } from "next/server";
import { safeNextPath } from "@/lib/paths";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data } = await supabase.auth.getClaims();
      const userId = data?.claims?.sub;
      if (userId) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("nickname, role")
          .eq("id", userId)
          .maybeSingle();
        const dest = profile?.nickname && profile?.role ? next : `/signup?next=${encodeURIComponent(next)}`;
        return NextResponse.redirect(`${origin}${dest}`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
