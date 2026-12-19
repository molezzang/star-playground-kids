import type { NextConfig } from "next";

// GitHub Pages(https://molezzang.github.io/star-playground-kids)에 올리는 정적 사이트
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NODE_ENV === "production" ? "/star-playground-kids" : "",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
