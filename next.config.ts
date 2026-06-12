import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "5757" },
    ],
  },
};

export default nextConfig;
