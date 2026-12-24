import type { Metadata } from "next";
import Link from "next/link";
import Page from "@/components/Page";

export const metadata: Metadata = { title: "Livraison et retours" };

export default function Livraison() {
  return (
    <Page titre="Livraison et retours">
      <h2>Livraison</h2>
      <p>En France, la livraison est offerte, assurée et remise contre signature. Comptez deux à quatre jours ouvrés après la préparation.</p>
      <p>Une montre gravée demande une semaine de plus.</p>
      <h2>Changer d’avis</h2>
      <p>Vous avez quatorze jours après la réception pour vous rétracter, sans donner de raison. Essayez la montre comme en boutique, puis renvoyez-la dans son écrin.</p>
      <p>Une montre gravée est faite pour vous seul&nbsp;: elle ne peut être ni reprise ni échangée. Sa garantie reste la même.</p>
      <p><Link className="lien" href="/retractation">Se rétracter</Link></p>
    </Page>
  );
}
