import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The photo of the desk has small handwriting in it, which gets blurry at the default of 75.
  images: { qualities: [85] },
  // Files in public/ are revalidated on every visit by default. The room's models and light
  // maps never change under the same version folder, so a changed file needs a new folder.
  headers: async () => [{
    source: "/book/:version/:path*",
    headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
  }],
};

export default nextConfig;
