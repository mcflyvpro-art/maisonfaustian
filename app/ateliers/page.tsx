import type { Metadata } from "next";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { ateliers, controles } from "@/lib/maison";
import { ETABLI, HORLOGER } from "@/lib/photos";

export const metadata: Metadata = { title: "Les ateliers", description: "Le trajet d’une montre Maison Faustian, du dessin au réglage." };

export default function Ateliers() {
  return (
    <>
      <Pan className="ouverture">
        <div className="tete">
          <h1 className="titre grand">Les ateliers</h1>
          <p>Le trajet d’une montre, du premier trait au dernier réglage. Cinq étapes, et des mains différentes à chacune.</p>
        </div>
        <Vue src={ETABLI} alt="Les mains d’un artisan au travail sous une lampe" ratio="21 / 9" ratioMobile="4 / 5" sizes="100vw" position="55% 45%" glisse preload />
      </Pan>
      <Pan className="aere">
        <ol className="trajet">
          {ateliers.map((a) => (
            <li key={a.nom}>
              <div className={a.fond ? "trajet-image plan" : "trajet-image"}>
                <Vue src={a.image === "HORLOGER" ? HORLOGER : a.image} alt={a.alt} ratio={a.fond ? "13 / 15" : "1"} sizes="(max-width: 760px) 100vw, 40vw" position={a.image === "HORLOGER" ? "62% 50%" : undefined} />
              </div>
              <div className="trajet-texte">
                <h2 className="titre">{a.nom}</h2>
                {a.textes.map((t) => <p key={t}>{t}</p>)}
                <p className="lieu">Lieu envisagé&nbsp;: {a.lieu}. Adresse à confirmer.</p>
              </div>
            </li>
          ))}
        </ol>
      </Pan>
      <Pan ton="sombre" className="aere">
        <div className="regles">
          <h2 className="titre">Avant l’envoi</h2>
          <dl>{controles.map(([t, p]) => <div key={t}><dt>{t}</dt><dd>{p}</dd></div>)}</dl>
        </div>
      </Pan>
    </>
  );
}
