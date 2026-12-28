/*
 * 公開內容的快取（todo.md #15）
 *
 * 頁面都是動態渲染，沒有快取時首頁每次會打 13 支 API。GET 的結果快取 60 秒，
 * 後台儲存後由 API 呼叫 /api/revalidate 立即清除；通知失敗時，60 秒是備援。
 * 快取只放記憶體（next.config.mjs 的 isrFlushToDisk: false），重新部署就會清空。
 */

/** 所有公開內容共用一個 tag：內容不常改，任何一筆更新就全部清掉，不用維護資源之間的關聯 */
export const CONTENT_CACHE_TAG = "content";

/** 快取秒數。過期後第一個請求仍拿到舊資料，同時在背景更新 */
export const CONTENT_CACHE_SECONDS = 60;

/** API 呼叫 /api/revalidate 時帶密鑰的 header */
export const REVALIDATE_SECRET_HEADER = "x-revalidate-secret";
