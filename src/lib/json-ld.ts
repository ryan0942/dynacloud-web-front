/**
 * 把 JSON-LD 物件轉成可以放進 `<script type="application/ld+json">` 的字串。
 *
 * `JSON.stringify` 不會跳脫 `<`：標題、摘要等內容如果含有 `</script>`，
 * HTML 解析器會提早結束這個 script 標籤，後面的內容就會被當成 HTML 執行。
 * 把 `<` 換成 `\u003c` 後，JSON 解析出來的值完全相同，但 HTML 解析器不會再把它當成標籤。
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
