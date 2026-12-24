import type { Metadata } from "next";
import Image from "next/image";
import AjoutBracelet from "@/components/AjoutBracelet";
import Pan from "@/components/Pan";
import Photo from "@/components/Photo";
import { bracelets, type Bracelet } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Bracelets", description: "Cuir et acier : les bracelets Maison Faustian." };

export default function Bracelets() {
  return (
    <>
      <Pan ton="sombre" className="plein plein-ombre">
        <Photo src="/images/rade-riz-large.webp" mobile="/images/rade-riz.webp" alt="Le bracelet grains de riz en acier, de près" preload />
        <div className="plein-texte"><h1>Bracelets</h1></div>
      </Pan>
      <Pan className="bracelets">
        <p className="bracelets-note">Chaque bracelet se change sans outil. 18&nbsp;mm pour une montre de 36, 20&nbsp;mm pour les 38 et 40.</p>
        <ul>
          {(Object.keys(bracelets) as Bracelet[]).map((id) => (
            <li key={id} id={id}>
              <div className="bracelets-image"><Image src={`/images/bracelet-${id}.webp`} alt={`Bracelet ${bracelets[id].nom.toLowerCase()}`} fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
              <div className="bracelets-texte">
                <h2>{bracelets[id].nom}</h2>
                <p>{bracelets[id].texte}</p>
                <AjoutBracelet id={id} />
              </div>
            </li>
          ))}
        </ul>
      </Pan>
    </>
  );
}
