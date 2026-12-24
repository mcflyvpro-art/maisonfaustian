import type { Metadata } from "next";
import Page from "@/components/Page";

export const metadata: Metadata = { title: "Confidentialité" };

export default function Confidentialite() {
  return (
    <Page titre="Confidentialité">
      <h2>Aujourd’hui</h2>
      <p>Le site ne dépose aucun cookie publicitaire et ne mesure pas votre visite. Votre panier est enregistré sur votre appareil, dans votre navigateur, et nulle part ailleurs.</p>
      <p>Les formulaires n’envoient rien tant que la boutique n’est pas ouverte. L’hébergeur conserve des journaux techniques nécessaires au fonctionnement du site.</p>
      <h2>À l’ouverture</h2>
      <p>Cette page décrira les données demandées pour une commande, leur durée de conservation et la façon d’exercer vos droits d’accès, de rectification et d’effacement.</p>
    </Page>
  );
}
