"use server";

import { serverFetcher } from "@/lib/fetcher/server";
import { withSanitizedContent } from "@/lib/sanitize-content";
import { PrivacyPolicyInterface } from "@/types/api-response/privacy-policy";

/** 取得隱私權政策, GET => /privacy-policy */
export async function getPrivacyPolicy() {
  return withSanitizedContent(
    serverFetcher<PrivacyPolicyInterface>("/privacy-policy"),
  );
}
