/**
 * 前台的 Content Security Policy（見根目錄 plan-security-headers-2026-12.md 步驟 5、7）。
 *
 * 強制模式：不在白名單的 script、iframe、連線會被瀏覽器擋下。新增第三方服務時要一起加進來。
 * 出問題要暫時放行時，把 CSP_HEADER 改回 "Content-Security-Policy-Report-Only"（只在 console 記錄）。
 *
 * script-src 用 nonce + 'strict-dynamic'：
 * - Next.js 會從 request 的 CSP header 讀出 nonce，自動加到它產生的 <script>
 * - GTM、GA、next-themes 的 inline script 由 layout 帶上 nonce
 * - 帶 nonce 的 script 再載入的 script（GTM 的 tag、reCAPTCHA、Next.js 的 chunk）也會放行
 * - 'unsafe-inline' 和 https: 只給不支援 'strict-dynamic' 的舊瀏覽器；新瀏覽器看到 nonce 會忽略它們
 * - <script type="application/ld+json"> 不會執行，不受 CSP 管
 */
export const CSP_HEADER = "Content-Security-Policy";

/** layout 用這個 request header 拿 nonce */
export const NONCE_HEADER = "x-nonce";

const GOOGLE_ANALYTICS = [
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://*.googletagmanager.com",
];

export function createNonce(): string {
  return btoa(crypto.randomUUID());
}

export function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV === "development";
  const apiHost = process.env.NEXT_PUBLIC_API_HOST;

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      "https:",
      "'unsafe-inline'",
      // next dev 的 HMR 需要 eval
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    // framer-motion、sonner 等會寫 style 屬性，沒辦法用 nonce
    "style-src": ["'self'", "'unsafe-inline'"],
    // 文章內文是後台編輯器貼上的 HTML，圖片可能來自任何網站（例如從 Facebook 貼上的 emoji 圖），
    // 所以圖片放行所有 https；圖片沒辦法執行程式，風險低
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "font-src": ["'self'", "data:"],
    "media-src": ["'self'", "https://storage.googleapis.com"],
    // 瀏覽器端的 react-query（src/api/*）和聯絡表單會直接呼叫 API
    "connect-src": [
      "'self'",
      ...(apiHost ? [apiHost] : []),
      ...GOOGLE_ANALYTICS,
      // GA4 也會送到 www.google.com/g/collect（2026-12-21 本機實測）
      "https://www.google.com",
      ...(isDev ? ["ws:"] : []),
    ],
    // reCAPTCHA、GTM 預覽
    "frame-src": [
      "https://www.google.com",
      "https://recaptcha.google.com",
      "https://www.googletagmanager.com",
    ],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
}
