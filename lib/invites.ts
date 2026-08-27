export const INVITE_DAYS = [7, 14] as const;
export const DEFAULT_INVITE_DAYS = 7;
export const DEFAULT_JOIN_PERMISSION = "edit" as const;

export type InviteDayOption = (typeof INVITE_DAYS)[number];

export function isInviteDays(value: number): value is InviteDayOption {
  return INVITE_DAYS.includes(value as InviteDayOption);
}

export function normalizeInviteDays(value: number | null | undefined): InviteDayOption {
  return isInviteDays(value ?? DEFAULT_INVITE_DAYS) ? value as InviteDayOption : DEFAULT_INVITE_DAYS;
}
