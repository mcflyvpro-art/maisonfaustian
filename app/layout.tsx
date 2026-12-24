import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import EnTete from "@/components/EnTete";
import Pied from "@/components/Pied";
import "./globals.css";

const didone = localFont({ src: "../fonts/antic-didone-latin-400-normal.woff2", variable: "--didone", display: "swap" });
// L'apostrophe d'Antic Didone est trop maigre : on emprunte celle de Gilda Display, et rien d'autre.
const apostrophe = localFont({
  src: "../fonts/gilda-display-latin-400-normal.woff2",
  variable: "--apostrophe",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+2019" }],
});
const jost = localFont({ src: "../fonts/jost-latin-wght-normal.woff2", variable: "--jost", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://maisonfaustian.vercel.app"),
  title: { default: "Maison Faustian", template: "%s, Maison Faustian" },
  description: "Maison Faustian, marque de montres indépendante fondée par deux amis passionnés d’horlogerie.",
  openGraph: { images: ["/images/partage.jpg"], locale: "fr_FR", type: "website", siteName: "Maison Faustian" },
  // Site provisoire : à retirer le jour du lancement pour apparaître dans Google.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f4f4f4" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${didone.variable} ${apostrophe.variable} ${jost.variable}`}>
      <body>
        <a className="saut" href="#contenu">Aller au contenu</a>
        <EnTete />
        <main id="contenu">{children}</main>
        <Pied />
      </body>
    </html>
  );
}
