"use server";

import { fetchFirstN } from "@/lib/fetcher/paginate";
import { serverFetcher } from "@/lib/fetcher/server";
import { withSanitizedContent } from "@/lib/sanitize-content";
import { GetNewsIdRequest, GetNewsRequest } from "@/types/api-request/news";
import {
  GetNewsCategoriesResponse,
  GetNewsIdResponse,
  GetNewsResponse,
} from "@/types/api-response/news";

/** 取得所有新聞, GET => /news（limit 超過 API 上限時分批要） */
export async function getNews(params: GetNewsRequest) {
  return fetchFirstN(
    (p: GetNewsRequest) => serverFetcher<GetNewsResponse>("/news", { body: p }),
    params,
  );
}

/** 取得所有新聞分類, GET => /news-categories */
export async function getNewsCategories() {
  return serverFetcher<GetNewsCategoriesResponse>("/news-categories");
}

/** 取得單個新聞, GET => /news/{id} */
export async function getNewsById({ id }: GetNewsIdRequest) {
  return withSanitizedContent(
    serverFetcher<GetNewsIdResponse>(`/news/${encodeURIComponent(id)}`),
  );
}
