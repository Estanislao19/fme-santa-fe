/** Optional public profile URL; never infer an account from a person's name. */
export function normalizeInstagram(value: string): string | null {
  if (!value.trim()) return "";
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
      !["instagram.com", "www.instagram.com"].includes(url.hostname.toLowerCase())) return null;
    const match = url.pathname.match(/^\/([a-zA-Z0-9._]{1,30})\/?$/);
    if (!match || ["p", "reel", "reels", "stories", "explore", "accounts", "direct"].includes(match[1].toLowerCase())) return null;
    return `https://www.instagram.com/${match[1]}/`;
  } catch { return null; }
}
