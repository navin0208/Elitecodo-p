/** Read a design token (CSS custom property) so charts follow the active theme. */
export function ecToken(name: string, fallback = '#8a847c'): string {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  } catch {
    return fallback;
  }
}
