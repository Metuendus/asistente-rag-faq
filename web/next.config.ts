import type { NextConfig } from "next";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  // El backend (Python + ADK) vive en otro proceso; Next.js lo expone en el mismo origen.
  async rewrites() {
    return [{ source: "/api/:ruta*", destination: `${API}/api/:ruta*` }];
  },
};

export default nextConfig;
