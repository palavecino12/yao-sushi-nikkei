import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // La carta ahora está en la portada: los links viejos a /menu siguen funcionando.
  async redirects() {
    return [{ source: "/menu", destination: "/", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
