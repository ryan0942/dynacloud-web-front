"use server";

import { fetchFirstN } from "@/lib/fetcher/paginate";
import { serverFetcher } from "@/lib/fetcher/server";
import { withSanitizedContent } from "@/lib/sanitize-content";
import { GetCasesIdRequest, GetCasesRequest } from "@/types/api-request/cases";
import {
  GetCaseCategoriesResponse,
  GetCaseIdResponse,
  GetCasesResponse,
} from "@/types/api-response/cases";

/** 取得所有案例, GET => /cases（limit 超過 API 上限時分批要） */
export async function getCases(params: GetCasesRequest) {
  return fetchFirstN(
    (p: GetCasesRequest) =>
      serverFetcher<GetCasesResponse>("/cases", { body: p }),
    params,
  );
}

/** 取得所有案例分類, GET => /case-categories */
export async function getCaseCategories() {
  return serverFetcher<GetCaseCategoriesResponse>("/case-categories");
}

/** 取得單一案例, GET => /cases/{id} */
export async function getCaseById({ id }: GetCasesIdRequest) {
  return withSanitizedContent(
    serverFetcher<GetCaseIdResponse>(`/cases/${encodeURIComponent(id)}`),
  );
}
