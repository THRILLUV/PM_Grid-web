import { ROLES, type RoleId } from "./messages";

export function isRoleId(value: string | null | undefined): value is RoleId {
  return Boolean(value && ROLES.some((role) => role.id === value));
}

export function isCompleteProfile(
  profile: {
    nickname?: string | null;
    role?: string | null;
  } | null,
): profile is { nickname: string; role: RoleId } {
  return Boolean(profile?.nickname && isRoleId(profile.role));
}
