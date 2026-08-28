"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "./supabase/client";
import { isSupabaseConfigured } from "./supabase/env";

export function useSignedIn() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const supabase = useMemo(
    () => (isSupabaseConfigured() ? createClient() : null),
    [],
  );

  useEffect(() => {
    if (!supabase) {
      setSignedIn(false);
      return;
    }
    let cancelled = false;
    supabase.auth.getUser().then(({ data }) => {
      if (!cancelled) setSignedIn(Boolean(data.user));
    });
    return () => {
      cancelled = true;
    };
  }, [supabase]);

  return signedIn;
}
