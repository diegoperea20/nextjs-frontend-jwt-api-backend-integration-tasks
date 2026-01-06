// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async rewrites() {
    return {
      // afterFiles significa: "Si no encontraste un archivo local, intenta esto"
      fallback: [
        {
          source: "/api/:path*",
          destination: `${process.env.BACKEND_URL || "http://localhost:5000"}/api/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;