import { createHash, timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";

import {
  CONTENT_CACHE_TAG,
  REVALIDATE_SECRET_HEADER,
} from "@/lib/content-cache";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** 清除公開內容的快取。只給 API 在後台儲存後呼叫（dynacloud-api 的 src/front-cache） */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return Response.json({ success: false }, { status: 503 });
  }

  // 先雜湊成相同長度再比對，不從回應時間洩漏密鑰
  const received = request.headers.get(REVALIDATE_SECRET_HEADER) ?? "";
  if (!timingSafeEqual(sha256(received), sha256(secret))) {
    return Response.json({ success: false }, { status: 401 });
  }

  revalidateTag(CONTENT_CACHE_TAG);
  return Response.json({ success: true });
}
