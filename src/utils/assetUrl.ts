export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/.test(path)) return path;

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;

  if (normalizedBase !== '/' && path.startsWith(normalizedBase)) {
    return path;
  }

  const clean = path.replace(/^(\.\/)+/, '').replace(/^\/+/, '');
  return `${normalizedBase}${clean}`;
}
