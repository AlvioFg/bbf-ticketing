export const AVATAR_KEYS = ["1", "2", "3", "4", "5"] as const;

export type AvatarKey = (typeof AVATAR_KEYS)[number];

export function avatarSrc(key: string | null | undefined): string {
  const k = AVATAR_KEYS.includes(key as AvatarKey) ? key : "1";
  return `/avatars/avatar-${k}.svg`;
}

export const AVATAR_LABELS: Record<AvatarKey, string> = {
  "1": "Kuning",
  "2": "Bintang",
  "3": "Gelembung",
  "4": "Karang",
  "5": "Gurita",
};
