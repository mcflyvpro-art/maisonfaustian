import Link from "next/link";
import Accueil from "@/components/Accueil";
import { Edito, Journal, Promesses, Tuiles } from "@/components/Blocs";
import Essayage from "@/components/Essayage";
import Lumiere from "@/components/Lumiere";
import Pan from "@/components/Pan";
import Sequence from "@/components/Sequence";
import Vue from "@/components/Vue";
import { ARCHE } from "@/lib/photos";

// le journal de l'accueil se met à jour tout seul
export const revalidate = 3600;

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

      <Pan ton="sombre" className="pan-sequence">
        <Sequence nom="bobine-tourne" alt="Une bobine de film qui tourne ; sur la pellicule, chaque image montre une montre" />
        <div className="sequence-texte">
          <h2 className="titre">L’horlogerie et le cinéma</h2>
          <div>
            <p>
              Une montre découpe la seconde en huit. Un projecteur la découpe en vingt-quatre. Quand c’est bien fait, on ne voit plus
              le découpage, on voit le temps passer.
            </p>
            <p>Nous aimons ces deux métiers autant l’un que l’autre. Nos montres se trouvent entre les deux.</p>
            <Link className="lien" href="/inspirations">Nos inspirations</Link>
          </div>
        </div>
      </Pan>

      <Pan className="aere">
        <Edito titre="Charles et Samuel" image={<Vue src={ARCHE} alt="Une arche du pont Saint-Bénézet au-dessus du Rhône, à Avignon" ratio="4 / 5" forme="voute" glisse position="72% 50%" />}>
          <p>
            Ils ont grandi dans le Sud et se sont rencontrés à l’internat. Ils ont parlé de montres et de films pendant trois ans, puis
            ils ont voulu faire les leurs.
          </p>
          <p>
            Ils ont commencé par une boîte, trois cadrans et cinq bracelets. La maison est née là.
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
          <h2 className="titre">Le journal</h2>
          <p>Des articles courts sur l’horlogerie, le cinéma et le Sud.</p>
        </div>
        <Journal />
        <p className="suite"><Link className="lien" href="/journal">Tout le journal</Link></p>
      </Pan>

      <Pan className="aere serre">
        <Promesses />
      </Pan>
    </>
  );
}
