import type { Metadata } from "next";
import { Accords, Promesses } from "@/components/Blocs";
import Configurateur from "@/components/Configurateur";
import Pan from "@/components/Pan";
import { modeles } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Composer sa montre", description: "Modèle, boîte, bracelet, taille et gravure : composez votre montre en trois dimensions." };

export default function Composer() {
  return (
    <>
      <Pan className="pan-produit">
        <Configurateur libre depart={{ ...modeles[0].choix, bracelet: "cuir-noir" }} />
      </Pan>
      <Pan className="aere">
        <div className="tete">
          <h2 className="titre">Trois idées</h2>
          <p>Des accords que l’on ne trouve pas dans la collection. Tous se composent juste au-dessus.</p>
        </div>
        <Accords />
      </Pan>
      <Pan className="aere serre"><Promesses /></Pan>
    </>
  );
}
