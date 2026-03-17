import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const withMDX = createMDX({
  extension: /\.mdx?$/,
});

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "mdx"],
  async rewrites() {
    return [
      // Error overlay / Monaco may request stackframe.js with a relative URL
      // from /practice/[id], resulting in /practice/stackframe.js (404).
      {
        source: "/practice/stackframe.js",
        destination: "https://unpkg.com/stackframe@2.0.6/dist/stackframe.min.js",
      },
    ];
  },
};

export default withMDX(nextConfig);
