import type { Metadata } from "next";
import Page from "@/components/Page";
import { maison } from "@/lib/maison";

export const metadata: Metadata = { title: "Mentions légales" };

export default function Mentions() {
  return (
    <Page titre="Mentions légales">
      <h2>Éditeur</h2>
      <p>{maison.nom}. Forme juridique, capital, siège, numéro SIREN et numéro de TVA à compléter à la création de l’entreprise.</p>
      <p>Directeur de la publication : à compléter. {maison.email}. {maison.telephone}.</p>
      <h2>Hébergeur</h2>
      <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>
      <h2>Images</h2>
      <p>Les montres présentées sont des images de synthèse. Au poignet, elles sont ajoutées sur quatre photographies retouchées, de Samantha Hurley (Burst), THE&nbsp;5TH, Akshay Bineesh et Yugdas Manandhar (Pexels).</p>
      <p>Les autres photographies viennent d’Unsplash : Compagnons, Roelf Bruinsma, Jossuha Théophile, Lucas Naegeli, Olivia Chaber, Domenico Adornato, Igor Sporynin, Jeremy Yap, Meizhi Lang, Jason Dent, Felix Mooneeram, Eric Terrade, Vanishing Point Images, Ruben Caldera, Matteo Vella, Nik.</p>
      <h2>Médiation</h2>
      <p>Médiateur de la consommation à compléter avant l’ouverture de la boutique.</p>
    </Page>
  );
}
