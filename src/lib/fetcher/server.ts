// Next.js build 時內建處理，不用安裝套件；從瀏覽器端的程式 import 這個檔案會 build 失敗
// eslint-disable-next-line import/no-unresolved
import "server-only";

import { getLocale } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { CONTENT_CACHE_SECONDS, CONTENT_CACHE_TAG } from "@/lib/content-cache";
import { BaseResponse } from "@/types/api-response";

import { resolveApiUrl } from "./api-url";
import { localeToAcceptLanguage, objectToQueryString } from "./helpers";

export type ServerRequestConfig = {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: any;
  headers?: Record<string, string>;
  requestType?: "json" | "formData";
  responseType?: "json" | "blob";
  /** 明確指定 locale（用於非 locale route 的情境，如 sitemap） */
  locale?: string;
};

/** 預設設定 */
const defaultConfig: ServerRequestConfig = {
  requestType: "json",
  responseType: "json",
};

/**
 * 在伺服器端呼叫 API，給 src/actions/* 使用。
 *
 * 不要在這個檔案加上 "use server"：那會讓每個 export 變成不用登入就能呼叫的公開端點，
 * endpoint、method、headers、body 全部由對方決定（SSRF）。
 * 對外只公開 src/actions/* 那些固定端點的 action。
 */
export async function serverFetcher<
  T,
  R extends ServerRequestConfig = ServerRequestConfig,
>(
  endpoint: string,
  config?: R,
): Promise<R extends { responseType: "blob" } ? Blob : BaseResponse<T>> {
  const finalConfig = { ...defaultConfig, ...config };
  const method = finalConfig.method?.toUpperCase() || "GET";

  // 取得當前 locale 並轉換為 Accept-Language 格式
  let currentLocale: string;
  if (finalConfig.locale) {
    currentLocale = finalConfig.locale;
  } else {
    try {
      currentLocale = await getLocale();
    } catch {
      currentLocale = routing.defaultLocale;
    }
  }
  const acceptLanguage = localeToAcceptLanguage(currentLocale);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Accept-Language": acceptLanguage,
    ...finalConfig.headers,
  };

  // FormData 不需要 Content-Type header
  if (finalConfig.requestType === "formData") {
    delete headers["Content-Type"];
  }

  const apiUrl = resolveApiUrl(process.env.NEXT_PUBLIC_API_HOST, endpoint);
  if (!apiUrl) {
    console.error("不允許的 API 路徑");
    return {
      success: false,
      result: null,
      message: "不允許的 API 路徑",
    } as R extends { responseType: "blob" } ? Blob : BaseResponse<T>;
  }

  let url = apiUrl;
  let body: string | FormData | undefined;

  if (finalConfig.body) {
    if (method === "GET") {
      // GET 請求將 body 轉為 query string
      const queryString = objectToQueryString(finalConfig.body);
      url += (url.includes("?") ? "&" : "?") + queryString;
    } else {
      // POST/PUT/PATCH/DELETE 請求
      body =
        finalConfig.requestType === "formData"
          ? objectToFormData(finalConfig.body)
          : JSON.stringify(finalConfig.body);
    }
  }

  // 公開內容快取（見 lib/content-cache.ts）。關鍵字搜尋的組合沒有上限，不放進快取
  const cacheable = method === "GET" && !finalConfig.body?.query;

  const response = await fetch(url, {
    method,
    headers,
    body,
    ...(cacheable
      ? {
          next: {
            revalidate: CONTENT_CACHE_SECONDS,
            tags: [CONTENT_CACHE_TAG],
          },
        }
      : { cache: "no-store" as const }),
  });

  // 錯誤處理
  if (!response.ok) {
    const data = (await response.clone().json()) as BaseResponse<any>;
    console.error(data.message || response.statusText);
  }

  // 如果是 blob 類型，直接回傳 blob
  if (finalConfig.responseType === "blob") {
    return response.blob() as Promise<
      R extends { responseType: "blob" } ? Blob : BaseResponse<T>
    >;
  }

  return response.json();
}

/** 物件轉換成 FormData */
function objectToFormData(obj: Record<string, any>): FormData {
  const formData = new FormData();
  Object.entries(obj).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });
  return formData;
}
