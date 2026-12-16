import path from "node:path";

import type { NextConfig } from "next";

const root = path.resolve(import.meta.dirname);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // This repo is its own project root, even if a parent folder has a lockfile.
  outputFileTracingRoot: root,
  turbopack: { root },
};

export default nextConfig;
