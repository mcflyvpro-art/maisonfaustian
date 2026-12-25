import type { Metadata } from "next";
import Page from "@/components/Page";
import Retractation from "@/components/Retractation";

export const metadata: Metadata = { title: "Se rétracter" };

export default function Page_() {
  return (
    <Page titre="Se rétracter" chapeau="Vous avez quatorze jours après la réception pour changer d’avis, sans donner de raison.">
      <Retractation />
      <p>Les bracelets, les couronnes et les boucles se rendent dans les mêmes conditions, tant qu’ils n’ont servi qu’à un essai.</p>
    </Page>
  );
}
