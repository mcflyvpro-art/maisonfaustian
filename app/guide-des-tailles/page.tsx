import type { Metadata } from "next";
import { Etapes } from "@/components/Blocs";
import Cotes from "@/components/Cotes";
import Page from "@/components/Page";
import Pan from "@/components/Pan";
import Regle from "@/components/Regle";
import { COTES, mm } from "@/lib/catalogue";

export const metadata: Metadata = { title: "La taille", description: "Une seule taille, 39 mm. Voyez la montre en grandeur réelle sur votre écran et mesurez votre poignet." };

export default function Guide() {
  return (
    <>
      <Page titre="Une taille, 39&nbsp;mm" chapeau="Voyez la montre à sa taille réelle, avec une pièce de 1 euro." large>
        <Regle />
      </Page>

      <Pan ton="sombre" className="aere">
        <h2 className="titre">Mesurer son poignet</h2>
        <Etapes etapes={[
          ["Un mètre de couturière", "Passez-le autour du poignet, juste derrière l’os, là où la montre se pose."],
          ["Ou une ficelle", "Faites le tour, marquez l’endroit où elle se rejoint, puis mesurez-la à plat."],
          ["Sans serrer", "Un doigt doit pouvoir passer dessous. Le poignet gonfle un peu en été."],
          ["Lire la mesure", "À partir de 15 cm, les cornes restent dans la largeur du poignet. En dessous, voyez d’abord la montre à sa taille réelle, juste au-dessus."],
        ]} />
      </Pan>

      <Pan className="aere cotes-pan">
        <div className="tete">
          <h2 className="titre">Les cotes</h2>
          <p>La mesure la plus utile n’est pas le diamètre. C’est la distance de corne à corne : elle ne doit pas dépasser la largeur du poignet.</p>
        </div>
        <Cotes montre="instant" />
        <div className="tableau">
          <table>
            <thead><tr><th scope="col">Cote</th><th scope="col">Mesure</th><th scope="col">À quoi elle sert</th></tr></thead>
            <tbody>
              <tr><th scope="row">Diamètre</th><td>{mm(COTES.diametre)}</td><td>La place du cadran, sans la couronne.</td></tr>
              <tr><th scope="row">De corne à corne</th><td>{mm(COTES.longueur)}</td><td>La place sur le poignet.</td></tr>
              <tr><th scope="row">Épaisseur</th><td>{mm(COTES.epaisseur)}</td><td>Le passage sous une manche, verre bombé compris.</td></tr>
              <tr><th scope="row">Entre les cornes</th><td>{mm(COTES.bracelet)}</td><td>La largeur du bracelet.</td></tr>
            </tbody>
          </table>
        </div>
      </Pan>

      <Pan className="aere serre">
        <div className="deux">
          <div>
            <h3>Pourquoi une seule taille</h3>
            <p>Le mécanisme est dessiné au dixième de millimètre pour ce cadran. Nous préférons soigner une boîte qui va à beaucoup de poignets, plutôt que trois à moitié.</p>
          </div>
          <div>
            <h3>Le poids</h3>
            <p>Sur cuir, elle se fait vite oublier. Le bracelet en acier ajoute du poids, mais il le répartit tout autour du poignet.</p>
          </div>
        </div>
      </Pan>
    </>
  );
}
