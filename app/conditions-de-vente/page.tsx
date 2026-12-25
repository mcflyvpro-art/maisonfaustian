import type { Metadata } from "next";
import Link from "next/link";
import Page from "@/components/Page";

export const metadata: Metadata = { title: "Conditions de vente" };

// Projet de conditions, à faire relire par un professionnel du droit avant l'ouverture.
export default function Conditions() {
  return (
    <Page titre="Conditions de vente" chapeau="Projet, à valider avant l’ouverture de la boutique.">
      <h2>Commande et prix</h2>
      <p>Les prix sont en euros, toutes taxes comprises. La vente est conclue quand le paiement est accepté et la commande confirmée par e-mail.</p>
      <h2>Livraison</h2>
      <p>La commande est livrée à l’adresse indiquée. Le délai est annoncé avant le paiement.</p>
      <h2>Droit de rétractation</h2>
      <p>Le client dispose de quatorze jours à compter de la réception pour se rétracter, sans motif (article L221-18 du Code de la consommation). Il peut le faire en ligne, sur la page <Link className="lien-texte" href="/retractation">Se rétracter</Link> (article L221-21).</p>
      <p>Quand une montre est vendue avec plusieurs bracelets, chacun peut être rendu séparément, au prix payé pour lui.</p>
      <h2>Garanties légales</h2>
      <p>Les produits bénéficient de la garantie légale de conformité de deux ans et de la garantie des vices cachés. L’encadré officiel prévu par l’article D211-2 du Code de la consommation sera inséré ici.</p>
      <h2>Litiges</h2>
      <p>Le client peut saisir gratuitement le médiateur de la consommation indiqué dans les mentions légales.</p>
    </Page>
  );
}
