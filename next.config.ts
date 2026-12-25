import type { NextConfig } from "next";

const config: NextConfig = {
  redirects: async () => [
    { source: "/carnet", destination: "/journal", permanent: true },
    { source: "/carnet/:slug", destination: "/journal/:slug", permanent: true },
  ],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 82],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2400],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default config;
