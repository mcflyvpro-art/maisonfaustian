import type { Metadata } from "next";
import Configurateur from "@/components/Configurateur";
import Pan from "@/components/Pan";
import { modeles } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Composer sa montre", description: "Cadran, boîte, bracelet, taille et gravure : composez votre montre." };

export default function Composer() {
  return (
    <Pan className="pan-produit">
      <Configurateur libre depart={{ ...modeles[0].choix, bracelet: "riz-acier" }} />
    </Pan>
  );
}
