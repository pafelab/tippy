export function getAbsoluteUrl(url: string | null | undefined): string {
  if (!url) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:") ||
    url.startsWith("linear-gradient")
  ) {
    return url;
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
  // Ensure we don't duplicate slashes
  const cleanBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
  const cleanPath = url.startsWith("/") ? url : `/${url}`;
  return `${cleanBase}${cleanPath}`;
}
