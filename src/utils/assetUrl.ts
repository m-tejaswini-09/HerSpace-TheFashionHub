/**
 * Resolves static asset URLs safely across root dev servers (`/`)
 * and subpath deployments like GitHub Pages (`/HerSpace-TheFashionHub/`).
 * Leaves external URLs (`http://`, `https://`, `data:`, `blob:`) untouched.
 */
export function resolveAssetUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (
    !trimmed ||
    /^(?:https?:|data:|blob:|mailto:|tel:|\/\/)/i.test(trimmed)
  ) {
    return trimmed;
  }

  const rawBase =
    ((import.meta as unknown as { env?: Record<string, string> }).env
      ?.BASE_URL || '/');
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  if (normalizedBase !== '/' && trimmed.startsWith(normalizedBase)) {
    return trimmed;
  }

  if (trimmed.startsWith('/')) {
    return `${normalizedBase}${trimmed.slice(1)}`;
  }

  return `${normalizedBase}${trimmed}`;
}
