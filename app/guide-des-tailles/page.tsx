import type { Metadata } from "next";
import Page from "@/components/Page";
import Regle from "@/components/Regle";
import { tailles, TAILLES } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Trouver sa taille", description: "Voir la montre à sa taille réelle sur votre écran." };
const mm = (n: number) => `${String(n).replace(".", ",")} mm`;

export default function Guide() {
  return (
    <Page titre="Trouver sa taille" chapeau="Voyez la montre à sa taille réelle, avec une pièce de 1 euro." large>
      <Regle />
      <div className="tableau">
        <table>
          <thead><tr><th scope="col">Boîte</th><th scope="col">Corne à corne</th><th scope="col">Épaisseur</th><th scope="col">Bracelet</th><th scope="col">Poignet</th></tr></thead>
          <tbody>
            {TAILLES.map((t) => (
              <tr key={t}><th scope="row">{t} mm</th><td>{mm(tailles[t].corne)}</td><td>{mm(tailles[t].epaisseur)}</td><td>{tailles[t].bracelet} mm</td><td>{tailles[t].texte.replace("Poignets ", "").replace(" cm", "\u00a0cm")}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  );
}
