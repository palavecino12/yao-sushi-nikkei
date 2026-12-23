import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Next 16 solo permite las calidades de imagen declaradas acá (90: paisaje y fotos de producto).
  images: { qualities: [75, 90] },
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
