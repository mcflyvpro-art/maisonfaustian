import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Defilement from "@/components/Defilement";
import EnTete from "@/components/EnTete";
import Pied from "@/components/Pied";
import Tiroir from "@/components/Tiroir";
import { PanierProvider } from "@/lib/panier";
import "./globals.css";
import "./mise-en-page.css";
import "./atelier.css";
import "./fiche.css";
import "./lancement.css";

const didone = localFont({ src: "../fonts/antic-didone-latin-400-normal.woff2", variable: "--didone", display: "swap" });
// L'apostrophe et le trait d'union d'Antic Didone sont mal dessinés : on emprunte ceux de Gilda Display, et rien d'autre.
const apostrophe = localFont({
  src: "../fonts/gilda-display-latin-400-normal.woff2",
  variable: "--apostrophe",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+2019, U+2D" }],
});
const jost = localFont({ src: "../fonts/jost-latin-wght-normal.woff2", variable: "--jost", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://maisonfaustian.vercel.app"),
  title: { default: "Maison Faustian", template: "%s, Maison Faustian" },
  description: "Maison Faustian, la marque de montres de Charles et Samuel, deux amis d’Avignon.",
  openGraph: { images: ["/images/5/partage.jpg"], locale: "fr_FR", type: "website", siteName: "Maison Faustian" },
  // Site provisoire : à retirer le jour du lancement pour apparaître dans Google.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f1efec", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${didone.variable} ${apostrophe.variable} ${jost.variable}`}>
      <body>
        <PanierProvider>
          <a className="saut" href="#contenu">Aller au contenu</a>
          <EnTete />
          <div className="pile">
            <main id="contenu">{children}</main>
            <Pied />
          </div>
          <Tiroir />
          <Defilement />
        </PanierProvider>
      </body>
    </html>
  );
}
