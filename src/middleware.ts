import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "@/i18n/routing";
import { buildCsp, createNonce, CSP_HEADER, NONCE_HEADER } from "@/lib/csp";

const handleI18nRouting = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const nonce = createNonce();
  const csp = buildCsp(nonce);

  // next-intl 會把 request header 轉給頁面：
  // Next.js 從 CSP header 讀出 nonce 加到它的 <script>；layout 從 x-nonce 拿給 GTM、GA、next-themes
  request.headers.set(NONCE_HEADER, nonce);
  request.headers.set(CSP_HEADER, csp);

  const response = handleI18nRouting(request);
  response.headers.set(CSP_HEADER, csp);
  return response;
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
