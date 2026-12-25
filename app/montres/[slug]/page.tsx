import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Coffret, Tuiles } from "@/components/Blocs";
import Configurateur from "@/components/Configurateur";
import Cotes from "@/components/Cotes";
import { Envol, Portrait } from "@/components/Histoire";
import Mecanisme from "@/components/Mecanisme";
import Pan from "@/components/Pan";
import Pieces from "@/components/Pieces";
import Vue from "@/components/Vue";
import { fiche, modele, modeles } from "@/lib/catalogue";
import { ChoixPartage } from "@/lib/choix";
import { SCENES } from "@/lib/galerie";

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

  const sombre = m.id === "noir", scene = SCENES[m.id];
  const [debut, ...suite] = m.recit;

  const envol = (
    <Pan key="envol" ton={sombre ? "sombre" : "clair"} className={`pan-envol ${sombre ? "faisceau" : ""}`}>
      <Envol modele={m} />
    </Pan>
  );

  return (
    <ChoixPartage depart={m.choix}>
      <Pan className="pan-produit">
        <Configurateur depart={m.choix} texte={<div className="options-texte"><p>{m.phrase}</p></div>} />
      </Pan>

      <Pan ton={sombre ? "sombre" : "clair"} className={`pan-portrait portrait-${scene.texte}`}>
        <Portrait depart={m.choix}>
          <h2 className="titre">{m.piece}</h2>
          <p>{debut}</p>
        </Portrait>
        <div className="recit-suite">
          <Vue src={m.portrait.src} alt={m.portrait.alt} ratio="4 / 5" forme="voute" sizes="(max-width: 760px) 80vw, 42vw" />
          <div>{suite.map((p) => <p key={p}>{p}</p>)}</div>
        </div>
      </Pan>

      {envol}

      <Pan ton="sombre" className="pan-mecanisme">
        <Mecanisme modele={m}>
          <h2 className="titre">{m.jeu.titre}</h2>
          {m.jeu.textes.map((t) => <p key={t}>{t}</p>)}
        </Mecanisme>
      </Pan>

      <Pan className="pan-pieces">
        <div className="tete">
          <h2 className="titre">Pièce par pièce</h2>
          <p>La montre s’ouvre devant vous, du verre jusqu’au fond.</p>
        </div>
        <Pieces modele={m} />
      </Pan>

      <Pan className="pan-mosaique">
        <ul className="mosaique" data-rang={rang} data-nombre={m.details.length}>
          {m.details.map((d, i) => (
            <li key={d.titre}>
              <Vue src={d.src} alt={d.alt} ratio={i === 0 ? "7 / 6" : i === 1 ? "4 / 5" : "1"} ratioMobile={d.tel ?? (i === 1 ? "4 / 5" : "1")} sizes={i === 0 ? "(max-width: 760px) 100vw, 58vw" : "(max-width: 760px) 100vw, 40vw"} />
              <div>
                <h3>{d.titre}</h3>
                <p>{d.texte}</p>
              </div>
            </li>
          ))}
        </ul>
      </Pan>

      <Pan className="panorama fondue">
        <Vue src={m.panorama.src} mobile={m.panorama.mobile} alt={m.panorama.alt} ratio="21 / 10" ratioMobile="4 / 5" sizes="100vw" position={m.id === "seance" ? "50% 40%" : undefined} />
        <p className="panorama-texte">{m.panorama.texte}</p>
      </Pan>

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
