import Link from "next/link";
import Accueil from "@/components/Accueil";
import { Edito, Journal, Promesses, Tuiles } from "@/components/Blocs";
import Essayage from "@/components/Essayage";
import Lumiere from "@/components/Lumiere";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { AVIGNON } from "@/lib/photos";

export default function Page() {
  return (
    <>
      <Pan forme="colle" className="pan-film">
        <h1 className="invisible">Maison Faustian</h1>
        <Accueil />
      </Pan>

      <Pan forme="vague" className="trois">
        <div className="tete">
          <h2 className="titre">Trois montres</h2>
          <p>La même boîte, le même mouvement, trois caractères. Elles portent les noms d’une plage, d’un massif et d’une rade de la Côte d’Azur.</p>
        </div>
        <Tuiles />
      </Pan>

      <Pan className="aere">
        <Edito titre="Charles et Samuel" image={<Vue src={AVIGNON} alt="Le pont Saint-Bénézet et sa chapelle, à Avignon" ratio="4 / 5" forme="voute" glisse position="50% 82%" />}>
          <p>
            Deux Avignonnais se sont rencontrés à l’internat. Ils ont parlé de montres pendant trois ans, puis ils ont voulu faire
            les leurs.
          </p>
          <p>
            À force de dire ce qu’ils auraient fait autrement, ils ont dessiné une boîte, trois cadrans et cinq bracelets. La maison
            a commencé là.
          </p>
          <Link className="lien" href="/maison">Leur histoire</Link>
        </Edito>
      </Pan>

      <Pan ton="sombre" className="nuit">
        <div className="nuit-grille">
          <div className="nuit-texte">
            <h2 className="titre">Déplacez la lampe</h2>
            <p>
              Le cadran de l’Estérel est brossé en rayons, du centre vers le bord. De face, il est noir. Dès que la lumière tourne,
              un éventail clair tourne avec elle.
            </p>
            <Link className="lien" href="/montres/esterel">Voir l’Estérel</Link>
          </div>
          <Lumiere />
        </div>
      </Pan>

      <Pan className="demontee">
        <Vue src="/images/pieces.webp" mobile="/images/pieces-mobile.webp" alt="Une montre démontée, pièces rangées à plat : bracelet, boîte, cadran, mouvement, verre, fond, aiguilles et couronne" ratio="16 / 10" ratioMobile="1200 / 1725" position="50% 0%" sizes="100vw" />
        <div className="demontee-texte">
          <h2 className="titre">Pièce par pièce</h2>
          <dl>
            <div><dt>La boîte</dt><dd>Acier 316L, polie à la main, 8,9 mm d’épaisseur.</dd></div>
            <div><dt>Le verre</dt><dd>Saphir bombé, traité contre les reflets.</dd></div>
            <div><dt>Le mouvement</dt><dd>Automatique, 42 heures de réserve, visible par le fond.</dd></div>
            <div><dt>Le bracelet</dt><dd>Veau pleine fleur ou acier, il se change sans outil.</dd></div>
          </dl>
          <Link className="lien" href="/savoir-faire">Le savoir-faire</Link>
        </div>
      </Pan>

      <Pan className="studio">
        <Essayage />
      </Pan>

      <Pan className="aere">
        <div className="tete">
          <h2 className="titre">Le carnet</h2>
          <p>Des textes courts sur les montres, le cinéma et la Côte d’Azur.</p>
        </div>
        <Journal choix={["le-temps-au-cinema", "dix-heures-dix", "grains-de-riz"]} />
        <p className="suite"><Link className="lien" href="/carnet">Tout le carnet</Link></p>
      </Pan>

      <Pan className="aere serre">
        <Promesses />
      </Pan>
    </>
  );
}
