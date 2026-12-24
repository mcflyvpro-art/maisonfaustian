import type { Metadata } from "next";
import Page from "@/components/Page";
import { maison } from "@/lib/maison";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <Page titre="Contact" chapeau="Une question, un essai, une idée de gravure : écrivez-nous.">
      <dl className="coordonnees">
        <div><dt>E-mail</dt><dd>{maison.email}</dd></div>
        <div><dt>Téléphone</dt><dd>{maison.telephone}</dd></div>
        <div><dt>Atelier et salon d’essayage</dt><dd>{maison.adresse}</dd></div>
        <div><dt>Horaires</dt><dd>{maison.horaires}</dd></div>
      </dl>
    </Page>
  );
}
