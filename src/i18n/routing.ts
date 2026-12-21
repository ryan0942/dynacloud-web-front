import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ["tw", "en"],

  // Used when no locale matches
  defaultLocale: "tw",

  // NEXT_LOCALE cookie 只在 https 送出（伺服器端設定和瀏覽器端切換語系時都會帶上）。
  // Chrome、Firefox 在 http://localhost 也接受 Secure cookie，本機開發不受影響。
  // 不能加 httpOnly：next-intl 切換語系時會在瀏覽器用 document.cookie 寫入
  localeCookie: { secure: true },
});
