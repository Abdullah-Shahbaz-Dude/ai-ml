import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "mdx"],
  experimental: {
    mdxRs: false,
  },
  transpilePackages: ["@mdx-js/react"],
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

export default withMDX(nextConfig);
