import type { Metadata } from "next";
import Lexique from "@/components/Lexique";
import Page from "@/components/Page";

export const metadata: Metadata = { title: "Le lexique", description: "Les mots de l’horlogerie, expliqués simplement." };

export default function PageLexique() {
  return (
    <Page titre="Le lexique" chapeau="Les mots de l’horlogerie, expliqués simplement." large>
      <Lexique />
    </Page>
  );
}
