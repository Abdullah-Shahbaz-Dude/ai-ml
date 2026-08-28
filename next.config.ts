import type { NextConfig } from "next";
import createMDX from "@next/mdx";

/** @type {import('@next/mdx').NextConfigWithMDX} */
const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],

  experimental: {
    mdxRs: true,
  },

  outputFileTracingIncludes: {
    "/academy/**": ["./content/academy/**/*"],
  },

  async rewrites() {
    return [
      {
        source: "/practice/stackframe.js",
        destination: "/stackframe.js",
      },
    ];
  },
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
    // This is key - don't pass complex objects here
    providerImportSource: "next-mdx-import-source-file",
  },
});

export default withMDX(nextConfig);
