import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep native/db drivers out of the Turbopack bundler — prevents hang on /api routes
  serverExternalPackages: ["pg", "openai"],
};

export default nextConfig;
