import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx"],
  experimental: {
    mdxRs: false,
  },
  async rewrites() {
    return [
      // Error overlay / Monaco may request stackframe.js with a relative URL
      // from /practice/[id], resulting in /practice/stackframe.js (404).
      {
        source: "/practice/stackframe.js",
        destination: "/stackframe.js",
      },
    ];
  },
};

export default nextConfig;
