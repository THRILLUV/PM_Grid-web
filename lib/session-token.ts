export function sessionAccessToken(
  session: { access_token?: string | null } | null | undefined,
): string | null {
  const token = session?.access_token?.trim();
  return token ? token : null;
}

export function userInsertAuthorization(accessToken: string | null | undefined) {
  const token = accessToken?.trim();
  if (!token) return null;
  return `Bearer ${token}`;
}
