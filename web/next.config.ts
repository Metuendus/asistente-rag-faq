import type { NextConfig } from "next";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // El backend (Python + ADK) corre en otro proceso; Next.js lo expone en el mismo origen, sin CORS.
  async rewrites() {
    return [{ source: "/api/:ruta*", destination: `${API}/api/:ruta*` }];
  },
};

export default nextConfig;
