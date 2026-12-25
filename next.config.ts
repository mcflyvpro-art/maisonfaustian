import type { NextConfig } from "next";
import { LARGEURS } from "./lib/largeurs.mjs";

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
  // une image plus petite que la largeur demandée est servie telle quelle
  rewrites: async () => ({ beforeFiles: [], afterFiles: [], fallback: [{ source: "/i/:largeur/:chemin*", destination: "/images/:chemin*" }] }),
  // les images se gardent un moment dans le navigateur : changer de couleur est immédiat
  headers: async () => ["/i/:chemin*", "/images/:chemin*", "/3d/:chemin*"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: source.startsWith("/3d") ? "public, max-age=3600, stale-while-revalidate=604800" : "public, max-age=300" }] })),
  images: {
    loader: "custom",
    loaderFile: "./lib/chargeur.ts",
    deviceSizes: LARGEURS.filter((l) => l >= 640),
    imageSizes: LARGEURS.filter((l) => l < 640),
  },
};

export default config;
