"use server";

import { fetchFirstN } from "@/lib/fetcher/paginate";
import { serverFetcher } from "@/lib/fetcher/server";
import { withSanitizedContent } from "@/lib/sanitize-content";
import { GetBlogsIdRequest, GetBlogsRequest } from "@/types/api-request/blogs";
import {
  GetBlogCategoriesResponse,
  GetBlogIdResponse,
  GetBlogsResponse,
} from "@/types/api-response/blogs";

/** 取得所有部落格, GET => /blogs（limit 超過 API 上限時分批要） */
export async function getBlogs(params: GetBlogsRequest) {
  return fetchFirstN(
    (p: GetBlogsRequest) =>
      serverFetcher<GetBlogsResponse>("/blogs", { body: p }),
    params,
  );
}

/** 取得所有部落格分類, GET => /blog-categories */
export async function getBlogCategories() {
  return serverFetcher<GetBlogCategoriesResponse>("/blog-categories");
}

/** 取得單一部落格, GET => /blogs/{id} */
export async function getBlogById({ id }: GetBlogsIdRequest) {
  return withSanitizedContent(
    serverFetcher<GetBlogIdResponse>(`/blogs/${encodeURIComponent(id)}`),
  );
}
