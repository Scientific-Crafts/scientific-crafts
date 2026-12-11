import type { NextConfig } from "next";
import createMDX from "@next/mdx"

const nextConfig: NextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  reactCompiler: true,
  images: {
    unoptimized: true,
  },
  agentRules: false,
  experimental: {
    agentFeedback: false,
    agentUpgrade: false
  },
  output: "export",
  trailingSlash: true,
};

const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
})

export default withMDX(nextConfig);