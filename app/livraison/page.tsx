import type { Metadata } from "next";
import Link from "next/link";
import { Coffret } from "@/components/Blocs";
import Page from "@/components/Page";
import Pan from "@/components/Pan";

export const metadata: Metadata = { title: "Livraison et retours" };

export default function Livraison() {
  return (
    <>
      <Page titre="Livraison et retours" large>
        <div className="deux">
          <div>
            <h2>Livraison</h2>
            <p>En France, la livraison est offerte, assurée et remise contre signature. Comptez deux à quatre jours ouvrés après la préparation.</p>
            <p>Un bracelet ou une boucle partent sous deux jours. Une couronne se pose à l’atelier&nbsp;: envoyez-nous la montre, nous la rendons en une semaine.</p>
            <p>Le colis ne porte ni le nom de la maison ni la nature de son contenu. Vérifiez-le devant le livreur : s’il est abîmé, refusez-le et prévenez-nous.</p>
          </div>
          <div>
            <h2>Changer d’avis</h2>
            <p>Vous avez quatorze jours après la réception pour vous rétracter, sans donner de raison. Essayez la montre comme en boutique, puis renvoyez-la dans son écrin.</p>
            <p>Un bracelet pris avec une montre peut être rendu seul. Vous êtes remboursé du prix payé pour lui.</p>
            <p><Link className="lien" href="/retractation">Se rétracter</Link></p>
          </div>
        </div>
      </Page>
      <Pan className="aere serre"><Coffret /></Pan>
    </>
  );
}
