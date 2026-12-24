import type { Metadata } from "next";
import Page from "@/components/Page";
import Retractation from "@/components/Retractation";

export const metadata: Metadata = { title: "Se rétracter" };

export default function Page_() {
  return (
    <Page titre="Se rétracter" chapeau="Vous avez quatorze jours après la réception pour changer d’avis, sans donner de raison.">
      <Retractation />
      <p>Les montres et les bracelets gravés, faits pour vous seul, ne sont pas concernés.</p>
    </Page>
  );
}
