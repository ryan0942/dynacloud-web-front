/**
 * 把 API 路徑接到 apiHost 後面，組出來的網址必須還在 apiHost 底下，否則回傳 null。
 *
 * 直接把字串接起來時，`.evil.example/x`（apiHost 沒有 port 時）和 `@evil.example/x`
 * 會改到別的主機；`/blogs/../contact` 會改到別的端點。
 */
export function resolveApiUrl(
  apiHost: string | undefined,
  endpoint: string,
): string | null {
  if (!apiHost || typeof endpoint !== "string" || !endpoint.startsWith("/")) {
    return null;
  }

  // URL 會把 `..`、`%2e%2e` 和反斜線正規化成別的路徑，先擋掉
  const path = endpoint.split(/[?#]/)[0];
  if (/[\\\t\r\n]/.test(path)) return null;
  if (path.split("/").some((part) => /^(\.|%2e){1,2}$/i.test(part))) {
    return null;
  }

  try {
    const target = new URL(`${apiHost}${endpoint}`);
    if (target.origin !== new URL(apiHost).origin) return null;
    return target.toString();
  } catch {
    return null;
  }
}
