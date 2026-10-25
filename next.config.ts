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

  async redirects() {
    return [
      {
        source: "/learn",
        destination: "/ai-ml",
        permanent: true,
      },
      {
        source: "/learn/:path*",
        destination: "/ai-ml/:path*",
        permanent: true,
      },
      {
        source: "/academy/matric",
        destination: "/academy/9th",
        permanent: true,
      },
      {
        source: "/academy/fsc",
        destination: "/academy/11th",
        permanent: true,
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
