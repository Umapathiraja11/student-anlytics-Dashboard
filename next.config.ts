import type { NextConfig } from "next";

/** API proxy is implemented in app/api/[...path]/route.ts (rewrites are unreliable for POST to external URLs in dev). */
const nextConfig: NextConfig = {};

export default nextConfig;
