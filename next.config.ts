import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // AVIF reduce el tráfico en teléfonos modernos; WebP queda como fallback.
  // Next genera el srcset responsive desde `sizes`, sin tener que versionar copias
  // de 480/1280/2400px en `public`.
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    // Las fotos se versionan por nombre y no cambian durante la sesión de una
    // versión publicada; permite reutilizar el resultado optimizado por un año.
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },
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
