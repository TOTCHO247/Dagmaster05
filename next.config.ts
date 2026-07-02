import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return process.env.NODE_ENV === "production"
      ? [
          {
            source: "/:path*",
            has: [{ type: "header", key: "x-forwarded-proto", value: "http" }],
            destination: "https://dagmaster05.ru/:path*",
            permanent: true,
          },
        ]
      : [];
  },
  outputFileTracingIncludes: {
    "**": [
      "./node_modules/mysql2/**",
      "./node_modules/drizzle-orm/**",
      "./node_modules/seq-queue/**",
      "./node_modules/denque/**",
    ],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "api.dicebear.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
