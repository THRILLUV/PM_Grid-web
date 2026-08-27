const ALLOWED_PREFIXES = ["/app", "/signup", "/settings", "/invite/", "/canvas"];

export function safeNextPath(raw: string | null | undefined): string {
  if (!raw) return "/app";
  if (!raw.startsWith("/")) return "/app";
  if (raw.startsWith("//") || raw.includes("://")) return "/app";
  const path = raw.split("?")[0] ?? "/app";
  if (ALLOWED_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix))) {
    return raw;
  }
  return "/app";
}

export function invitePath(token: string) {
  return `/invite/${encodeURIComponent(token)}`;
}

export function loginPath(next?: string) {
  const dest = safeNextPath(next);
  return dest === "/app" ? "/login" : `/login?next=${encodeURIComponent(dest)}`;
}
