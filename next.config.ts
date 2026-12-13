import type { NextConfig } from "next";

const isK8s = process.env.BUILD_TARGET === "k8s";

const nextConfig: NextConfig = {
  output: isK8s ? "standalone" : "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
