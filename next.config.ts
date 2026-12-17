import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Demo ficticia: tampoco se indexan las imágenes ni otros archivos.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
