import type { Metadata } from "next";
import Link from "next/link";
import AjoutBracelet from "@/components/AjoutBracelet";
import { Accords, Edito, Etapes } from "@/components/Blocs";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { bracelets, type Bracelet } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Bracelets", description: "Cuir et acier : les bracelets Maison Faustian." };

export default function Bracelets() {
  return (
    <>
      <Pan className="ouverture">
        <div className="tete">
          <h1 className="titre grand">Bracelets</h1>
          <p>Trois cuirs, deux aciers. Ils se changent sans outil et vont sur toutes nos montres : 18&nbsp;mm pour la 36, 20&nbsp;mm pour les 38 et 40.</p>
        </div>
      </Pan>

      <Pan className="etal">
        <ul>
          {(Object.keys(bracelets) as Bracelet[]).map((id) => (
            <li key={id} id={id}>
              <Vue src={`/images/bracelet-${id}.webp`} alt={`Bracelet ${bracelets[id].nom.toLowerCase()}`} ratio="4 / 5" sizes="(max-width: 760px) 100vw, 40vw" />
              <div className="etal-texte">
                <h2>{bracelets[id].nom}</h2>
                <p>{bracelets[id].texte}</p>
                <p className="matiere-ligne">{bracelets[id].matiere}.</p>
                <AjoutBracelet id={id} />
              </div>
            </li>
          ))}
        </ul>
      </Pan>

      <Pan className="aere">
        <div className="tete">
          <h2 className="titre">Trois accords</h2>
          <p>Un bracelet change une montre plus que tout le reste. En voici trois qui le montrent bien.</p>
        </div>
        <Accords />
        <p className="suite"><Link className="lien" href="/composer">Composer ma montre</Link></p>
      </Pan>

      <Pan ton="sombre" className="aere">
        <h2 className="titre">Changer de bracelet</h2>
        <Etapes etapes={[
          ["Retourner la montre", "Posez-la sur un linge, verre contre le tissu. Deux petits leviers dépassent sous le bracelet, près des cornes."],
          ["Tirer le levier", "Faites-le glisser vers le milieu du bracelet avec l’ongle. La barrette se rétracte et le brin se détache."],
          ["Poser le nouveau", "Engagez un côté de la barrette dans la corne, tirez le levier, alignez, relâchez."],
          ["Vérifier", "Tirez doucement sur le brin. S’il ne bouge pas, la montre est prête."],
        ]} />
      </Pan>

      <Pan className="aere">
        <Edito titre="Cuir ou acier" image={<Vue src="/images/cuir-large.webp" alt="Le grain et les coutures d’un bracelet en cuir noir" ratio="1" glisse />}>
          <p>Le cuir est plus chaud, plus léger, plus discret. Il n’aime ni l’eau ni la grande chaleur, et il faut le remplacer au bout de deux ou trois ans s’il est porté chaque jour.</p>
          <p>L’acier va dans la mer et dure aussi longtemps que la montre. Il pèse plus lourd, et il prend de fines rayures qui finissent par se fondre les unes dans les autres.</p>
          <p>On peut garder les deux : l’acier de mai à septembre, le cuir le reste de l’année.</p>
          <Link className="lien" href="/journal/grains-de-riz">L’histoire du grain de riz</Link>
        </Edito>
      </Pan>
    </>
  );
}
