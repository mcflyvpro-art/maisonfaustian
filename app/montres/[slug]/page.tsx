import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Coffret, Edito, Tuiles } from "@/components/Blocs";
import Configurateur from "@/components/Configurateur";
import Cotes from "@/components/Cotes";
import Mecanisme from "@/components/Mecanisme";
import Pan from "@/components/Pan";
import Pieces from "@/components/Pieces";
import AuPoignet from "@/components/Porte";
import Vue from "@/components/Vue";
import { fiche, modele, modeles } from "@/lib/catalogue";
import { ChoixPartage } from "@/lib/choix";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => modeles.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = modele((await params).slug);
  return m ? { title: m.nom, description: m.phrase } : {};
}

export default async function Page({ params }: Props) {
  const m = modele((await params).slug);
  if (!m) notFound();
  const rang = modeles.indexOf(m);

  const panorama = (
    <Pan key="panorama" className="panorama">
      <Vue src={m.panorama.src} mobile={m.panorama.mobile} alt={m.panorama.alt} ratio="21 / 10" ratioMobile="4 / 5" sizes="100vw" glisse position={m.id === "seance" ? "50% 40%" : undefined} />
      <p className="panorama-texte">{m.panorama.texte}</p>
    </Pan>
  );
  const details = (
    <Pan key="details" className="aere">
      <ul className="details" data-rang={rang} data-nombre={m.details.length}>
        {m.details.map((d, i) => (
          <li key={d.titre}>
            <Vue src={d.src} alt={d.alt} ratio={i === 0 ? "1" : "4 / 3"} ratioMobile={d.tel} sizes={i === 0 ? "(max-width: 760px) 100vw, 55vw" : "(max-width: 760px) 100vw, 40vw"} />
            <h3>{d.titre}</h3>
            <p>{d.texte}</p>
          </li>
        ))}
      </ul>
    </Pan>
  );

  return (
    <ChoixPartage depart={m.choix}>
      <Pan className="pan-produit">
        <Configurateur depart={m.choix} texte={<div className="options-texte"><p>{m.phrase}</p></div>} />
      </Pan>

      <Pan className="aere">
        <Edito titre={m.piece} sens={rang === 1 ? "droite" : "gauche"} image={<Vue src={m.portrait.src} alt={m.portrait.alt} ratio="4 / 5" forme="voute" glisse />}>
          {m.recit.map((p) => <p key={p}>{p}</p>)}
        </Edito>
      </Pan>

      <Pan ton="sombre" className="pan-mecanisme">
        <Mecanisme modele={m}>
          <h2 className="titre">{m.jeu.titre}</h2>
          {m.jeu.textes.map((t) => <p key={t}>{t}</p>)}
        </Mecanisme>
      </Pan>

      <Pan className="pan-porte"><AuPoignet depart={m.choix} /></Pan>

      <Pan className="pan-pieces">
        <div className="tete">
          <h2 className="titre">Pièce par pièce</h2>
          <p>La montre s’ouvre devant vous, du verre jusqu’au fond.</p>
        </div>
        <Pieces modele={m} />
      </Pan>

      {rang === 1 ? [panorama, details] : [details, panorama]}

      <Pan className="aere cotes-pan">
        <div className="tete">
          <h2 className="titre">Ses dimensions</h2>
          <p>Sans cornes, une montre de 39&nbsp;mm se porte comme une plus petite. <Link className="lien-texte" href="/guide-des-tailles">Trouver sa taille</Link></p>
        </div>
        <Cotes depart={m.choix.taille} montre={m.id} />
      </Pan>

      <Pan className="aere">
        <div className="fiche">
          <h2 className="titre">Caractéristiques</h2>
          <div>
            {fiche(m.choix).map(([groupe, lignes], i) => (
              <details key={groupe} open={i === 0 || i === 4}>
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
        <Tuiles montres={modeles.filter((x) => x !== m)} />
      </Pan>
    </ChoixPartage>
  );
}
