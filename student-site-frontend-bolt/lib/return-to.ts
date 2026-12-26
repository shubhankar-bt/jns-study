/** Accept only known internal reading/account routes, never arbitrary URLs. */
export function safeReturnTo(value: string | null, isAdmin: boolean): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\x00-\x20]/.test(value)) return '/';
  const path = value.split(/[?#]/, 1)[0];
  if (path.includes('%') || path.split('/').some(segment => segment === '.' || segment === '..')) return '/';
  if (/^\/admin(?:\/|$)/.test(path)) return isAdmin ? value : '/';
  return /^\/(?:$|(?:articles|current-affairs|category|study-materials|search|profile|saved)(?:\/[^/]+)?\/?$)/.test(path) ? value : '/';
}
export function loginHref(path: string): string {
  return '/login?returnTo=' + encodeURIComponent(path);
}
