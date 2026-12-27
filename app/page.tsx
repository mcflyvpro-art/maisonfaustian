import type { Viewport } from "next";
import Link from "next/link";
import { Edito, Journal, Portees, Promesses, Tuiles } from "@/components/Blocs";
import { Envol } from "@/components/Histoire";
import Lancement from "@/components/Lancement";
import Mecanisme from "@/components/Mecanisme";
import Ouverture from "@/components/Ouverture";
import Pan from "@/components/Pan";
import Pieces from "@/components/Pieces";
import Vue from "@/components/Vue";
import { modeles } from "@/lib/catalogue";
import { ARCHE } from "@/lib/photos";

// le journal de l'accueil se met à jour tout seul
export const revalidate = 3600;
// la barre du téléphone est noire comme le rideau ; Lancement la rend claire quand il se lève
export const viewport: Viewport = { themeColor: "#0d0b09" };

export default function Page() {
  const [instant] = modeles;
  return (
    <>
      <Lancement />
      <Pan forme="colle" className="pan-ouverture">
        <Ouverture nom={instant.nom} href={`/montres/${instant.slug}`} debut={
          <>
            <h1>Maison Faustian</h1>
            <p>Dans un projecteur de cinéma, une petite croix d’acier arrête chaque image. Nous l’avons mise dans une montre.</p>
          </>
        } />
      </Pan>

      <Pan forme="vague" className="trois">
        <div className="tete">
          <h2 className="titre">Un projecteur, trois montres</h2>
          <p>Démontez un projecteur : il reste une croix qui arrête l’image, un disque qui coupe la lumière et deux bobines qui portent le film. Nous avons fait une montre avec chacune de ces pièces.</p>
        </div>
        <Tuiles />
      </Pan>

      <Pan className="portees">
        <div className="tete">
          <h2 className="titre">Au poignet</h2>
          <p>Les cornes descendent vers le poignet et la boîte se pose à plat. Trente-neuf millimètres, et la manche passe par-dessus.</p>
        </div>
        <Portees />
      </Pan>

      <Pan className="pan-envol">
        <Envol modele={{ id: "instant", envol: { src: "/images/5/envol-noir-clair.webp", alt: "Le Noir suspendu, son bracelet en acier noir ouvert", texte: "Le premier maillon épouse la boîte. Les suivants sont autant d’images d’un film." } }} />
      </Pan>

      <Pan ton="sombre" className="pan-mecanisme">
        <Mecanisme modele={instant}>
          <h2 className="titre">{instant.jeu.titre}</h2>
          {instant.jeu.textes.map((t) => <p key={t}>{t}</p>)}
        </Mecanisme>
      </Pan>

      <Pan className="pan-pieces">
        <div className="tete">
          <h2 className="titre">Pièce par pièce</h2>
          <p>La montre s’ouvre devant vous, du verre jusqu’au fond.</p>
        </div>
        <Pieces modele={instant} />
      </Pan>

      <Pan className="aere">
        <Edito titre="Charles et Samuel" image={<Vue src={ARCHE} alt="Une arche du pont Saint-Bénézet au-dessus du Rhône, à Avignon" ratio="4 / 5" forme="voute" glisse position="72% 50%" />}>
          <p>
            Ils ont grandi dans le Luberon et se sont rencontrés à l’internat, à Avignon. Le soir, ils sortaient un projecteur et regardaient des films.
          </p>
          <p>
            Ensuite ils parlaient de la montre qu’ils feraient un jour. Celle-ci vient de ces soirées.
          </p>
          <Link className="lien" href="/maison">Leur histoire</Link>
        </Edito>
      </Pan>

      <Pan className="panorama">
        <Vue src="/images/5/trois-montres.webp" mobile="/images/5/trois-montres-tel.webp" alt="Le Noir sur acier noir, L’Instant sur cuir noir et La Séance sur cuir marron, debout côte à côte" ratio="2 / 1" ratioMobile="4 / 5" sizes="100vw" />
        <p className="panorama-texte">
          Acier, acier noir, bronze : à chaque montre son métal. Chacune se porte aussi sur cuir. <Link className="lien-texte" href="/bracelets">Les voir un par un</Link>
        </p>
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
