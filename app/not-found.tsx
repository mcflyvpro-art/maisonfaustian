import Link from "next/link";
import Page from "@/components/Page";

export default function Introuvable() {
  return (
    <Page titre="Cette page n’existe pas.">
      <Link className="bouton" href="/montres">Voir les montres</Link>
    </Page>
  );
}
