import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this folder — the Uttirno monorepo has its own root
  // package-lock.json (for repo-wide scripts, not a workspace), which Turbopack
  // otherwise misdetects as this app's root and warns about on every build.
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
