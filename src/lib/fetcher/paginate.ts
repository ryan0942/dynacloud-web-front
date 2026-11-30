import type { PaginationRequest } from "@/types/api-request";
import type { BaseResponse, PaginatedResponse } from "@/types/api-response";

/** API 每次最多回幾筆（dynacloud-api 的 MAX_PAGE_LIMIT，見 src/common/utils/pagination.ts） */
export const API_MAX_LIMIT = 100;

/**
 * 取得前 limit 筆。
 *
 * 列表的「載入更多」用 limit = 每批筆數 × 載入次數，從第 1 頁一次要齊。
 * API 每次最多回 100 筆，超過時改成每次 100 筆分批要再合併，回傳格式跟一次要齊相同
 * （page = 1、limit = 要求的筆數、has_next = 後面還有沒有資料）。
 */
export async function fetchFirstN<T, P extends PaginationRequest>(
  fetchPage: (params: P) => Promise<BaseResponse<PaginatedResponse<T>>>,
  params: P,
): Promise<BaseResponse<PaginatedResponse<T>>> {
  const limit = params.limit ?? 0;
  if (limit <= API_MAX_LIMIT || (params.page ?? 1) !== 1) {
    return fetchPage(params);
  }

  const data: T[] = [];
  let page = 1;
  let res = await fetchPage({ ...params, page, limit: API_MAX_LIMIT });
  for (;;) {
    if (!res.success || !res.result) return res;
    data.push(...res.result.data);
    if (data.length >= limit || !res.result.pagination.has_next) break;
    page += 1;
    res = await fetchPage({ ...params, page, limit: API_MAX_LIMIT });
  }

  const items = data.slice(0, limit);
  const { total } = res.result.pagination;
  return {
    ...res,
    result: {
      data: items,
      pagination: { page: 1, limit, total, has_next: items.length < total },
    },
  };
}
