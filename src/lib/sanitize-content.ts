import "server-only"; // eslint-disable-line import/no-unresolved -- Next.js build 時內建處理

import sanitizeHtml from "sanitize-html";

import { BaseResponse } from "@/types/api-response";

/*
 * 文章內文（CKEditor 的 HTML）的白名單過濾（todo.md #12）
 *
 * CKEditor 只在後台的瀏覽器裡過濾，直接呼叫 API 可以存進任何 HTML，所以顯示前要再過濾一次。
 * 在 server action 取回資料時執行：瀏覽器拿到的已經是乾淨的 HTML，也不用下載這個套件。
 * 後台的編輯器新增功能（例如嵌入影片）時，要把它產生的標籤、class、樣式加進來，否則前台不會顯示。
 */

const COLOR =
  /^(#[\da-f]{3,8}|[a-z]+|(rgb|hsl)a?\([\d\s.,%/]+(deg)?[\d\s.,%/]*\))$/i;
// 不接受負值：負的 margin 可以把內容移到頁面其他位置
const LENGTH = /^(auto|\d*\.?\d+(px|em|rem|pt|%)?)$/i;
const LENGTHS =
  /^(auto|\d*\.?\d+(px|em|rem|pt|%)?)(\s+(auto|\d*\.?\d+(px|em|rem|pt|%)?)){0,3}$/i;
const KEYWORD = /^[a-z-]+$/i;
const BORDER = /^[\w\s#%.,()-]+$/;
const FONT_SIZE = /^(\d*\.?\d+(px|em|rem|pt|%)|[a-z-]+)$/i;

/** 只放排版用的樣式。position、z-index、background-image 等不在內，避免蓋住頁面或載入外部資源 */
const ALLOWED_STYLES: Record<string, RegExp[]> = {
  color: [COLOR],
  "background-color": [COLOR],
  "font-size": [FONT_SIZE],
  "text-align": [KEYWORD],
  "vertical-align": [KEYWORD],
  "list-style-type": [KEYWORD],
  float: [KEYWORD],
  width: [LENGTH],
  height: [LENGTH],
  "aspect-ratio": [/^[\d.]+\s*(\/\s*[\d.]+)?$/],
  margin: [LENGTHS],
  "margin-left": [LENGTH],
  "margin-right": [LENGTH],
  padding: [LENGTHS],
  "border-collapse": [KEYWORD],
  "--ck-content-list-marker-color": [COLOR],
  "--ck-content-list-marker-font-size": [FONT_SIZE],
};
for (const side of ["", "-top", "-right", "-bottom", "-left"]) {
  ALLOWED_STYLES[`border${side}`] = [BORDER];
  ALLOWED_STYLES[`border${side}-color`] = [BORDER];
  ALLOWED_STYLES[`border${side}-style`] = [KEYWORD];
  ALLOWED_STYLES[`border${side}-width`] = [LENGTHS];
  if (side) ALLOWED_STYLES[`padding${side}`] = [LENGTH];
}

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    ...["h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "hr", "blockquote"],
    ...["strong", "b", "em", "i", "u", "s", "del", "sub", "sup", "code", "pre"],
    ...["span", "div", "a", "ul", "ol", "li", "img", "figure", "figcaption"],
    ...["table", "caption", "colgroup", "col", "thead", "tbody", "tfoot"],
    ...["tr", "th", "td"],
  ],
  allowedAttributes: {
    "*": ["style", "dir", "lang"],
    a: ["href", "target", "rel", "title"],
    img: ["src", "srcset", "sizes", "alt", "title", "width", "height"],
    ol: ["start", "reversed", "type"],
    li: ["value", "data-list-item-id"],
    col: ["span"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan", "scope"],
  },
  // 只放 CKEditor 自己的 class。其他的不能放：Tailwind 的 `fixed inset-0 z-50` 就能蓋住整個頁面
  allowedClasses: {
    "*": [
      "ck-*",
      "image",
      "image-*",
      "image_resized",
      "table",
      "table-style-*",
    ],
  },
  allowedStyles: { "*": ALLOWED_STYLES },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
};

/** 過濾 CKEditor 的 HTML，只留下白名單內的標籤、屬性、class、樣式 */
export function sanitizeContentHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS);
}

/** 過濾 API 回應裡的 content 欄位 */
export async function withSanitizedContent<T extends { content: string }>(
  request: Promise<BaseResponse<T>>,
): Promise<BaseResponse<T>> {
  const res = await request;
  if (!res.result?.content) return res;
  return {
    ...res,
    result: { ...res.result, content: sanitizeContentHtml(res.result.content) },
  };
}
