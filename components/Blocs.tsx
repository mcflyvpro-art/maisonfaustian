import Link from "next/link";
import type { ReactNode } from "react";
import Montre from "./Montre";
import Vignette from "./Vignette";
import Vue from "./Vue";
import { journal } from "@/lib/journal";
import { euros, modeles, prixMontre, type Choix, type Modele } from "@/lib/catalogue";

/** Un texte et une image côte à côte. `sens` choisit le côté de l'image sur grand écran. */
export function Edito({ titre, niveau = 2, image, sens = "gauche", children }: {
  titre?: string;
  niveau?: 1 | 2;
  image: ReactNode;
  sens?: "gauche" | "droite";
  children: ReactNode;
}) {
  const T = niveau === 1 ? "h1" : "h2";
  return (
    <div className="edito" data-sens={sens}>
      <div className="edito-image">{image}</div>
      <div className="edito-texte">
        {titre && <T className="titre">{titre}</T>}
        {children}
      </div>
    </div>
  );
}

const TON: Record<Modele["id"], string> = { instant: "clair", noir: "noir", seance: "gris" };

/** Les montres, chacune dans sa lumière. Sur téléphone, on les fait défiler du doigt. */
export function Tuiles({ montres = modeles }: { montres?: Modele[] }) {
  return (
    <ul className="tuiles" data-nombre={montres.length} tabIndex={0} aria-label="Nos montres">
      {montres.map((m) => (
        <li key={m.slug} data-fond={TON[m.id]}>
          <Link href={`/montres/${m.slug}`}>
            <h3>{m.nom}</h3>
            <Montre choix={m.choix} nom={`Montre ${m.nom}`} sizes="(max-width: 760px) 80vw, 33vw" />
            <p>{m.phrase}</p>
            <p className="prix">{euros(prixMontre(m.choix))}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const accords: { titre: string; texte: string; choix: Choix }[] = [
  { titre: "Le positif", texte: "L’Instant en acier noir, sur cuir blanc.", choix: { modele: "instant", boite: "noir", bracelet: "cuir-blanc", taille: 39, gravure: "" } },
  { titre: "Le muet", texte: "La Séance, boîte et bracelet en acier.", choix: { modele: "seance", boite: "acier", bracelet: "pellicule", taille: 39, gravure: "" } },
  { titre: "Le clair-obscur", texte: "Le Noir dans une boîte claire, sur cuir gris.", choix: { modele: "noir", boite: "acier", bracelet: "cuir-gris", taille: 39, gravure: "" } },
];

/** Trois associations que l'on ne trouve pas dans la collection. */
export function Accords() {
  return (
    <ul className="accords">
      {accords.map((a) => (
        <li key={a.titre}>
          <Montre choix={a.choix} nom={a.texte} sizes="(max-width: 760px) 60vw, 28vw" />
          <h3>{a.titre}</h3>
          <p>{a.texte}</p>
        </li>
      ))}
    </ul>
  );
}

/** Les derniers articles : le plus récent en grand, les suivants à côté. */
export async function Journal({ nombre = 4 }: { nombre?: number }) {
  const [un, ...autres] = (await journal()).slice(0, nombre);
  return (
    <div className="journal">
      <Vignette a={un} forme="carte" />
      <div className="journal-suite">
        {autres.map((a) => <Vignette key={a.slug} a={a} />)}
      </div>
    </div>
  );
}

/** Ce que l'on trouve en ouvrant le coffret. */
export function Coffret() {
  return (
    <Edito titre="Dans l’écrin" sens="droite" image={<Vue src="/images/ecrin-ouvert.webp" alt="La montre dans son écrin, une boîte de pellicule ronde" ratio="10 / 7" forme="droit" />}>
      <p>Une boîte de pellicule, ronde, en métal noirci. À l’intérieur, du velours et une bobine sur laquelle le bracelet s’enroule.</p>
      <ul className="liste">
        <li>La montre, réglée à l’heure de Paris</li>
        <li>Sa carte de garantie, datée et numérotée</li>
        <li>Un chiffon doux pour l’acier</li>
        <li>Une notice courte, en français</li>
      </ul>
    </Edito>
  );
}

const promesses: [string, string, string, string][] = [
  ["Livraison offerte", "En France, assurée et remise contre signature.", "/livraison", "Livraison et retours"],
  ["Quatorze jours pour changer d’avis", "Essayez-la chez vous, comme en boutique.", "/retractation", "Se rétracter"],
  ["Garantie de deux ans", "Le mouvement, la boîte, le cadran et les aiguilles.", "/services", "Entretien et garantie"],
  ["Une phrase à graver", "Vingt-six signes au dos, à la place de la nôtre.", "/composer", "Composer ma montre"],
];

export function Promesses() {
  return (
    <ul className="promesses">
      {promesses.map(([t, p, href, l]) => (
        <li key={t}>
          <h3>{t}</h3>
          <p>{p}</p>
          <Link className="lien petit" href={href}>{l}</Link>
        </li>
      ))}
    </ul>
  );
}

/** Des gestes à faire dans l'ordre. */
export function Etapes({ etapes }: { etapes: [string, string][] }) {
  return (
    <ol className="etapes">
      {etapes.map(([t, p]) => <li key={t}><h3>{t}</h3><p>{p}</p></li>)}
    </ol>
  );
}
