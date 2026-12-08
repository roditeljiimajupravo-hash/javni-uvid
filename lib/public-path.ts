/** Map application URLs to a GitHub Pages project directory when building that edition. */
export function publicPath(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
  if (!base || !path.startsWith('/') || path.startsWith('//')) return path;
  const [pathname, suffix = ''] = path.split(/(?=[?#])(.+)/, 2);
  const isPage = /^\/(institucije|o-arhivi|doprinesi|api\/indeks|predmet\/[^/]+)$/.test(pathname);
  return base + pathname + (isPage ? '/' : '') + suffix;
}
