import type { NextConfig } from "next";

const config: NextConfig = {
  redirects: async () => [
    { source: "/carnet", destination: "/journal", permanent: true },
    { source: "/carnet/:slug", destination: "/journal/:slug", permanent: true },
    { source: "/journal/trois-lieux", destination: "/journal/un-projecteur-trois-montres", permanent: false },
    { source: "/journal/grains-de-riz", destination: "/journal/deux-perforations", permanent: false },
    { source: "/montres/garoupe", destination: "/montres/l-instant", permanent: false },
    { source: "/montres/esterel", destination: "/montres/le-noir", permanent: false },
    { source: "/montres/rade", destination: "/montres/la-seance", permanent: false },
  ],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 82],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2400],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default config;
