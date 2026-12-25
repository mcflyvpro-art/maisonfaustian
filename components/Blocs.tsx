import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import Montre from "./Montre";
import Vignette from "./Vignette";
import Vue from "./Vue";
import { journal } from "@/lib/journal";
import { euros, modeles, nommer, parId, prixMontre, type Choix, type Modele } from "@/lib/catalogue";
import { habit, portee, type Poignet } from "@/lib/galerie";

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

const portees: [Poignet, Choix][] = [
  ["homme", { modele: "instant", boite: "acier", bracelet: "cuir-marron", taille: 39, plus: [] }],
  ["femme", { modele: "seance", boite: "acier", bracelet: "pellicule", taille: 39, plus: [] }],
  ["nuit", { modele: "noir", boite: "noir", bracelet: "cuir-noir", taille: 39, plus: [] }],
];

/** Les trois montres portées, en couleurs. */
export function Portees() {
  return (
    <ul>
      {portees.map(([poignet, c], i) => (
        <li key={poignet}>
          <Link href={`/montres/${parId(c.modele).slug}`}>
            <span className="cadre"><Image src={portee(poignet, c)} alt={`${nommer(c)} au poignet, ${habit(c)}`} fill sizes={i ? "(max-width: 760px) 100vw, 32vw" : "(max-width: 760px) 100vw, 40vw"} quality={82} /></span>
            <p><strong>{nommer(c)}</strong><span>{habit(c).replace("boîte", "Boîte")}, {euros(prixMontre(c))}</span></p>
          </Link>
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
    <Edito titre="Dans l’écrin" sens="droite" image={<Vue src="/images/3/ecrin-ouvert.webp" alt="La montre dans son écrin, une boîte de pellicule ronde" ratio="10 / 7" forme="droit" />}>
      <p>Une boîte de pellicule, ronde, en métal noirci. À l’intérieur, du velours et une bobine sur laquelle le bracelet s’enroule. Les bracelets ajoutés se rangent dessous, à plat.</p>
      <ul className="liste">
        <li>La montre, réglée à l’heure de Paris</li>
        <li>Sa carte de garantie, datée et numérotée</li>
        <li>Le tournevis pour changer de bracelet</li>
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
  ["Plusieurs bracelets", "Ajoutés à la montre, ils coûtent un tiers de moins.", "/composer", "Composer ma montre"],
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
