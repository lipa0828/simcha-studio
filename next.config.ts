import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["puppeteer-core"],
  poweredByHeader: false,
};

export default nextConfig;
