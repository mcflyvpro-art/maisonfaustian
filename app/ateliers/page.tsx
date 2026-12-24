import type { Metadata } from "next";
import Page from "@/components/Page";
import { ateliers } from "@/lib/maison";

export const metadata: Metadata = { title: "Les ateliers", description: "Le trajet d’une montre Maison Faustian, du dessin au réglage." };

export default function Ateliers() {
  return (
    <Page titre="Les ateliers" chapeau="Le trajet d’une montre, du premier trait au dernier réglage." large>
      <ol className="ateliers">
        {ateliers.map((a) => (
          <li key={a.nom}>
            <h2>{a.nom}</h2>
            <p>{a.texte}</p>
            <p className="ateliers-lieu">Lieu envisagé&nbsp;: {a.lieu}. Adresse à confirmer.</p>
          </li>
        ))}
      </ol>
    </Page>
  );
}
