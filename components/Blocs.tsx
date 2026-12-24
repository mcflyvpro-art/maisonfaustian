import Link from "next/link";
import type { ReactNode } from "react";
import Balancier from "./Balancier";
import Montre from "./Montre";
import Vue from "./Vue";
import { carnet, type Article } from "@/lib/carnet";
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

const TON: Record<Modele["slug"], string> = { garoupe: "clair", esterel: "noir", rade: "gris" };

/** Les montres, chacune dans sa lumière. Sur téléphone, on les fait défiler du doigt. */
export function Tuiles({ montres = modeles }: { montres?: Modele[] }) {
  return (
    <ul className="tuiles" data-nombre={montres.length} tabIndex={0} aria-label="Nos montres">
      {montres.map((m) => (
        <li key={m.slug} data-fond={TON[m.slug]}>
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

/** Le cœur de la montre : le balancier en marche et les chiffres du mouvement. */
export function Calibre({ lien = true }: { lien?: boolean }) {
  return (
    <div className="calibre">
      <Balancier />
      <div className="calibre-texte">
        <h2 className="titre">Le mouvement</h2>
        <p>
          Le balancier est la pièce qui compte le temps. Il part d’un côté, son ressort le rappelle, et il repart de l’autre, huit
          fois par seconde. Ici, vous le voyez au ralenti.
        </p>
        <dl>
          <div><dt>Remontage</dt><dd>Automatique, dans les deux sens</dd></div>
          <div><dt>Fréquence</dt><dd>28 800 alternances par heure</dd></div>
          <div><dt>Rubis</dt><dd>26</dd></div>
          <div><dt>Réserve de marche</dt><dd>42 heures</dd></div>
        </dl>
        {lien && <Link className="lien" href="/savoir-faire">Le savoir-faire</Link>}
      </div>
    </div>
  );
}

const accords: { titre: string; texte: string; choix: Choix }[] = [
  { titre: "Le contraste", texte: "Cadran noir, acier poli, cuir blanc. Pour l’été.", choix: { cadran: "noir", boite: "acier", bracelet: "cuir-blanc", taille: 38, gravure: "" } },
  { titre: "L’orage", texte: "Cadran argent, acier noir jusqu’au fermoir. Un ciel d’août vers six heures.", choix: { cadran: "argent", boite: "noir", bracelet: "riz-noir", taille: 38, gravure: "" } },
  { titre: "L’inversé", texte: "Boîte noire, cadran blanc, cuir noir. On ne voit plus que l’heure.", choix: { cadran: "blanc", boite: "noir", bracelet: "cuir-noir", taille: 38, gravure: "" } },
];

/** Trois associations de cadran et de bracelet. */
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

export function Vignette({ a, grande = false }: { a: Article; grande?: boolean }) {
  return (
    <Link className={`vignette ${grande ? "grande" : ""}`} href={`/carnet/${a.slug}`}>
      <Vue src={a.image} alt="" ratio={grande ? "16 / 10" : "4 / 3"} position={a.position} sizes={grande ? "(max-width: 760px) 100vw, 60vw" : "(max-width: 760px) 40vw, 30vw"} />
      <div>
        <h3>{a.titre}</h3>
        <p>{a.resume}</p>
      </div>
    </Link>
  );
}

/** Un article en grand, les suivants à côté. */
export function Journal({ choix }: { choix: string[] }) {
  const [un, ...autres] = choix.map((s) => carnet.find((a) => a.slug === s)!);
  return (
    <div className="journal">
      <Vignette a={un} grande />
      <div className="journal-suite">
        {autres.map((a) => <Vignette key={a.slug} a={a} />)}
      </div>
    </div>
  );
}

/** Ce que l'on trouve en ouvrant le coffret. */
export function Coffret() {
  return (
    <Edito titre="Dans l’écrin" sens="droite" image={<Vue src="/images/ecrin.webp" alt="La montre dans son écrin rond en cuir noir" ratio="10 / 7" forme="droit" />}>
      <p>Un écrin rond, gainé de cuir noir et doublé de velours. Il est fait pour rester sur une commode, pas au fond d’un placard.</p>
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
  ["Seize signes à graver", "Des initiales, une date, un prénom, au dos de la montre.", "/composer", "Composer ma montre"],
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
