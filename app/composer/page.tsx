import type { Metadata } from "next";
import { Promesses } from "@/components/Blocs";
import Configurateur from "@/components/Configurateur";
import Idees from "@/components/Idees";
import Pan from "@/components/Pan";
import { modeles } from "@/lib/catalogue";
import { ChoixPartage } from "@/lib/choix";

export const metadata: Metadata = { title: "Composer sa montre", description: "Modèle, boîte, bracelets et taille : composez votre montre en 3D et en photos." };

export default function Composer() {
  const depart = { ...modeles[0].choix, bracelet: "cuir-marron" as const };
  return (
    <ChoixPartage depart={depart}>
      <Pan className="pan-produit">
        <Configurateur libre depart={depart} />
      </Pan>
      <Pan className="aere">
        <div className="tete">
          <h2 className="titre">Trois points de départ</h2>
          <p>Touchez une montre pour la reprendre plus haut, puis changez ce que vous voulez.</p>
        </div>
        <Idees />
      </Pan>
      <Pan className="aere serre"><Promesses /></Pan>
    </ChoixPartage>
  );
}
