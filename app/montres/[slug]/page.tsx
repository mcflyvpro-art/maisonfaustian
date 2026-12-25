import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calibre, Coffret, Edito, Tuiles } from "@/components/Blocs";
import Configurateur from "@/components/Configurateur";
import Cotes from "@/components/Cotes";
import Lumiere from "@/components/Lumiere";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { fiche, modele, modeles, type Modele } from "@/lib/catalogue";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => modeles.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = modele((await params).slug);
  return m ? { title: m.nom, description: m.phrase } : {};
}

/** Chaque montre a son moment à elle : la lumière des persiennes, la lampe dans le noir, la petite seconde. */
function Moment({ m }: { m: Modele }) {
  if (m.slug === "garoupe")
    return (
      <Pan className="panorama">
        <Vue src="/images/persiennes.webp" mobile="/images/persiennes-mobile.webp" alt="La Garoupe sous la lumière des persiennes" ratio="21 / 10" ratioMobile="4 / 5" sizes="100vw" glisse />
        <p className="panorama-texte">Deux heures de l’après-midi, volets mi-clos. Le blanc du cadran prend la couleur du mur.</p>
      </Pan>
    );
  if (m.slug === "esterel")
    return (
      <Pan ton="sombre" className="nuit">
        <div className="nuit-grille">
          <div className="nuit-texte">
            <h2 className="titre">Déplacez la lampe</h2>
            <p>Le noir n’est jamais tout à fait noir. Faites glisser la couronne, ou la montre elle-même, et regardez les rayons du cadran suivre la lumière.</p>
          </div>
          <Lumiere />
        </div>
      </Pan>
    );
  return (
    <Pan ton="sombre" className="seconde">
      <Vue src="/images/rade-secondes.webp" alt="Le compteur des secondes de la Rade" ratio="1" sizes="(max-width: 760px) 100vw, 60vw" glisse />
      <div className="seconde-texte">
        <h2 className="titre">Soixante secondes à part</h2>
        <p>Le petit cadran mesure 8,6 mm de large. Il est posé en contrebas, et son aiguille passe sous celle des minutes sans jamais la toucher.</p>
        <p>Pour la mettre à l’heure exacte, tirez la couronne quand la petite aiguille passe en haut : elle s’arrête, et repart quand vous la repoussez.</p>
      </div>
    </Pan>
  );
}

export default async function Page({ params }: Props) {
  const m = modele((await params).slug);
  if (!m) notFound();
  const autres = modeles.filter((x) => x !== m);
  const rang = modeles.indexOf(m);
  const moment = <Moment key="moment" m={m} />;

  const recit = (
    <Pan key="recit" className="aere">
      <Edito titre={`La ${m.nom}`.replace("La Estérel", "L’Estérel")} sens={rang === 1 ? "droite" : "gauche"}
        image={<Vue src={m.portrait.src} alt={m.portrait.alt} ratio="4 / 5" forme="voute" glisse />}>
        <p>{m.origine} <Link className="lien-texte" href="/journal/trois-lieux">D’où vient ce nom</Link></p>
        {m.recit.map((p) => <p key={p}>{p}</p>)}
        <h3>Comment la porter</h3>
        <p>{m.porter}</p>
      </Edito>
    </Pan>
  );

  const details = (
    <Pan key="details" className="aere">
      <ul className="details" data-rang={rang}>
        {m.details.map((d, i) => (
          <li key={d.titre}>
            <Vue src={d.src} alt={d.alt} ratio={i === 0 ? "1" : "4 / 3"} sizes={i === 0 ? "(max-width: 760px) 100vw, 55vw" : "(max-width: 760px) 100vw, 40vw"} />
            <h3>{d.titre}</h3>
            <p>{d.texte}</p>
          </li>
        ))}
      </ul>
    </Pan>
  );

  const cotes = (
    <Pan key="cotes" className="aere cotes-pan">
      <div className="tete">
        <h2 className="titre">Au poignet</h2>
        <p>Les vraies mesures, de face et de profil. <Link className="lien-texte" href="/guide-des-tailles">Trouver sa taille</Link></p>
      </div>
      <Cotes depart={m.choix.taille} montre={m.slug} />
    </Pan>
  );

  // les trois pages ne se suivent pas dans le même ordre
  const suite = [
    [recit, moment, details, cotes],
    [moment, recit, cotes, details],
    [recit, details, moment, cotes],
  ][rang];

  return (
    <>
      <Pan className="pan-produit">
        <Configurateur depart={m.choix} titre={m.nom} texte={<div className="options-texte"><p>{m.phrase}</p></div>} />
      </Pan>

      {suite}

      <Pan ton="sombre" className="nuit"><Calibre /></Pan>

      <Pan className="aere">
        <div className="fiche">
          <h2 className="titre">Caractéristiques</h2>
          <div>
            {fiche(m.choix).map(([groupe, lignes], i) => (
              <details key={groupe} open={i === 0}>
                <summary>{groupe}</summary>
                <dl>{lignes.map(([titre, valeur]) => <div key={titre}><dt>{titre}</dt><dd>{valeur}</dd></div>)}</dl>
              </details>
            ))}
          </div>
        </div>
      </Pan>

      <Pan className="aere serre"><Coffret /></Pan>

      <Pan className="trois">
        <div className="tete"><h2 className="titre">Les deux autres</h2></div>
        <Tuiles montres={autres} />
      </Pan>
    </>
  );
}
