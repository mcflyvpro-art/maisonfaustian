import type { Metadata } from "next";
import Link from "next/link";
import { Edito, Etapes } from "@/components/Blocs";
import Pan from "@/components/Pan";
import { BraceletSeul, PieceSeule } from "@/components/Seuls";
import Vue from "@/components/Vue";
import { bracelets, BRACELETS, euros, PIECES_SEULES, remise } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Bracelets et pièces", description: "Bracelets en acier et en cuir, couronnes et boucles : les pièces des montres Maison Faustian, vendues à l’unité." };

export default function Bracelets() {
  const cuir = bracelets["cuir-marron"], acier = bracelets.pellicule;
  return (
    <>
      <Pan className="ouverture">
        <div className="tete">
          <h1 className="titre grand">Bracelets et pièces</h1>
          <p>Tout ce qui se change sur nos montres, vendu à l’unité. Nos trois cuirs vont sur L’Instant, Le Noir et La Séance. L’acier va sur les deux premières.</p>
        </div>
      </Pan>

      <Pan className="etal">
        <ul>
          {BRACELETS.map((id, i) => <li key={id} id={id}><BraceletSeul id={id} grand={i === 0} /></li>)}
        </ul>
      </Pan>

      <Pan ton="sombre" className="aere offre">
        <div className="offre-corps">
          <h2 className="titre">Avec une montre</h2>
          <div>
            <p>Un bracelet de plus coûte moins cher quand il part avec la montre. Il voyage dans le même écrin.</p>
            <dl>
              <div><dt>Un cuir de plus</dt><dd>{euros(cuir.avec)} <span>au lieu de {euros(cuir.seul)}</span></dd></div>
              <div><dt>L’acier en plus</dt><dd>{euros(acier.avec)} <span>au lieu de {euros(acier.seul)}</span></dd></div>
              <div><dt>Tous ensemble</dt><dd>{euros(remise("instant"))} de moins encore<span>, ou {euros(remise("seance"))} pour La Séance</span></dd></div>
            </dl>
            <Link className="lien" href="/composer">Composer ma montre</Link>
          </div>
        </div>
      </Pan>

      <Pan className="aere">
        <div className="tete" id="pieces">
          <h2 className="titre">Couronnes et boucles</h2>
          <p>De petites pièces, que l’on touche tous les jours.</p>
        </div>
        <ul className="petites">
          {PIECES_SEULES.map((id) => <li key={id}><PieceSeule id={id} /></li>)}
        </ul>
      </Pan>

      <Pan className="aere serre">
        <h2 className="titre">Changer de bracelet</h2>
        <Etapes etapes={[
          ["Retourner la montre", "Posez-la sur un linge, verre contre le tissu. Le bracelet tient entre les cornes par deux barrettes à ressort."],
          ["Enlever", "Glissez la fourche de l’outil entre la corne et le bracelet, poussez la barrette vers l’intérieur, et le brin se libère."],
          ["Poser le nouveau", "Placez un bout de la barrette dans le trou de la corne, rentrez l’autre avec l’outil, puis relâchez en face du second trou."],
          ["Vérifier", "Un petit clic se fait entendre de chaque côté. Tirez doucement sur le brin : s’il ne bouge pas, la montre est prête."],
        ]} />
      </Pan>

      <Pan className="aere">
        <Edito titre="Cuir ou acier" sens="droite" image={<Vue src="/images/4/bracelets-croises.webp" alt="Un bracelet en acier et un bracelet en cuir marron, posés l’un sur l’autre" ratio="1" glisse />}>
          <p>Le cuir est plus chaud, plus léger, plus discret. Il n’aime ni l’eau ni la grande chaleur, et il faut le remplacer au bout de deux ou trois ans s’il est porté chaque jour.</p>
          <p>L’acier va dans la mer et dure aussi longtemps que la montre. Il pèse plus lourd, et il prend de fines rayures qui finissent par se fondre les unes dans les autres.</p>
          <p>On peut garder les deux&nbsp;: l’acier de mai à septembre, le cuir le reste de l’année.</p>
          <Link className="lien" href="/montres">Voir les montres</Link>
        </Edito>
      </Pan>
    </>
  );
}
