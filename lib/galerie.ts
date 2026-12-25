import { boites, bracelets, nommer, type Choix } from "./catalogue";

/** Les photos d'une montre. Les fichiers sont faits par outils/galerie.py et outils/porte ; leur nom suit les choix. */
export type Cliche = { id: string; src: string; alt: string; legende: string };
type Portee = Pick<Choix, "modele" | "boite" | "bracelet"> & { taille?: Choix["taille"] };

const D = "/images/3/";
const minuscule = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
export const habit = (c: Portee) => `boîte en ${minuscule(boites[c.boite].nom)}, bracelet en ${minuscule(bracelets[c.bracelet].nom)}`;

export const POIGNETS = ["homme", "femme", "nuit", "studio"] as const;
export type Poignet = (typeof POIGNETS)[number];
const POIGNET: Record<Poignet, string> = {
  homme: "Sous une manche de chemise",
  femme: "Avec un chemisier en soie",
  nuit: "Le soir, dans la pénombre",
  studio: "Bras nu, sous une seule lampe",
};

/** La photo de l’homme existe dans ces tailles ; les autres sont en 39 mm. */
const TAILLES_HOMME: Choix["taille"][] = [37, 39, 41];
export const portee = (p: Poignet, c: Portee) => `${D}porte/${p}-${c.modele}-${c.boite}-${c.bracelet}${p === "homme" && c.taille && c.taille !== 39 && TAILLES_HOMME.includes(c.taille) ? `-${c.taille}` : ""}.webp`;
export const studio = (vue: "trois-quarts" | "couche", c: Portee) => `${D}studio/${vue}-${c.modele}-${c.boite}-${c.bracelet}.webp`;
export const detail = (c: Pick<Choix, "boite" | "bracelet">) => `${D}studio/detail-${c.boite}-${c.bracelet}.webp`;

export function cliches(c: Portee): Cliche[] {
  const nom = nommer(c), h = habit(c);
  const porte = (p: Poignet): Cliche => ({ id: p, src: portee(p, c), alt: `${nom} au poignet, ${h}`, legende: p === "homme" && TAILLES_HOMME.includes(c.taille ?? 39) ? `${POIGNET.homme}, en ${c.taille ?? 39}\u00a0mm` : POIGNET[p] });
  return [
    { id: "trois-quarts", src: studio("trois-quarts", c), alt: `${nom} debout, de trois quarts, ${h}`, legende: "De trois quarts" },
    porte("homme"),
    { id: "macro", src: `${D}studio/macro-${c.modele}-${c.boite}.webp`, alt: `Le mécanisme du cadran ${nom === "Le Noir" ? "du Noir" : `de ${nom}`}, de très près`, legende: "Le cadran, de très près" },
    porte("femme"),
    { id: "couche", src: studio("couche", c), alt: `${nom} vue du côté de la couronne, ${h}`, legende: "Du côté de la couronne" },
    porte("nuit"),
    { id: "detail", src: detail(c), alt: `Le bracelet en ${minuscule(bracelets[c.bracelet].nom)}, de près`, legende: `Le bracelet en ${minuscule(bracelets[c.bracelet].nom)}` },
    porte("studio"),
    { id: "dos", src: `${D}studio/dos-${c.boite}-${c.bracelet}.webp`, alt: "Le dos de la montre, sa masse en forme de bobine et le nom de la maison", legende: "Le dos et la masse en bobine" },
  ];
}
