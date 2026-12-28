import createNextIntlPlugin from "next-intl/plugin";

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    reactCompiler: true,
    // 快取只放記憶體（上限 cacheMaxMemorySize，預設 50MB）。寫到硬碟沒有上限，換不同的參數就能塞滿 VM
    isrFlushToDisk: false,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_RECAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
  }
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
