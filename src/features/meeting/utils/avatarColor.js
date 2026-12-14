// Same family of hues as the website's 3D participant cards.
export const AVATAR_COLORS = ['#4F6BFF', '#8B5CF6', '#0EA5B7', '#2563EB', '#C026D3', '#0891B2', '#6D28D9', '#16A34A'];

/** Stable colour for a person: the same user always gets the same hue. */
export function pickAvatarColor(seed) {
  const text = String(seed ?? '');
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) | 0;
  }

  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}
