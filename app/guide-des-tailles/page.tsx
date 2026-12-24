import type { Metadata } from "next";
import { Etapes } from "@/components/Blocs";
import Cotes from "@/components/Cotes";
import Page from "@/components/Page";
import Pan from "@/components/Pan";
import Regle from "@/components/Regle";
import { tailles, TAILLES } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Trouver sa taille", description: "Mesurer son poignet et voir la montre à sa taille réelle sur votre écran." };
const mm = (n: number) => `${String(n).replace(".", ",")} mm`;

export default function Guide() {
  return (
    <>
      <Page titre="Trouver sa taille" chapeau="Voyez la montre à sa taille réelle, avec une pièce de 1 euro." large>
        <Regle />
      </Page>

      <Pan ton="sombre" className="aere">
        <h2 className="titre">Mesurer son poignet</h2>
        <Etapes etapes={[
          ["Un mètre de couturière", "Passez-le autour du poignet, juste derrière l’os, là où la montre se pose."],
          ["Ou une ficelle", "Faites le tour, marquez l’endroit où elle se rejoint, puis mesurez-la à plat."],
          ["Sans serrer", "Un doigt doit pouvoir passer dessous. Le poignet gonfle un peu en été."],
          ["Lire la taille", "Jusqu’à 16 cm, la 36. De 15 à 18 cm, la 38. Au-delà de 17 cm, la 40."],
        ]} />
      </Pan>

      <Pan className="aere cotes-pan">
        <div className="tete">
          <h2 className="titre">Les trois tailles</h2>
          <p>La mesure la plus utile n’est pas le diamètre. C’est la distance de corne à corne : elle ne doit pas dépasser la largeur du poignet.</p>
        </div>
        <Cotes />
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
      </Pan>

      <Pan className="aere serre">
        <div className="deux">
          <div>
            <h3>Entre deux tailles</h3>
            <p>Prenez la plus petite si vous portez souvent une chemise : elle passe mieux sous le poignet. Prenez la plus grande si vous aimez sentir la montre.</p>
          </div>
          <div>
            <h3>Le poids</h3>
            <p>Sur cuir, les trois se font vite oublier. Le bracelet en acier ajoute du poids, mais il le répartit tout autour du poignet.</p>
          </div>
        </div>
      </Pan>
    </>
  );
}
