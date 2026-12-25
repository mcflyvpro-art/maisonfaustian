import { boites, bracelets, nommer, type Choix, type Modele } from "./catalogue";

/** Les photos d'une montre. Les fichiers sont faits par outils/galerie.py et outils/porte ; leur nom suit les choix. */
export type Cliche = { id: string; src: string; alt: string; legende: string };
type Portee = Pick<Choix, "modele" | "boite" | "bracelet"> & { taille?: Choix["taille"] };

const D = "/images/3/";
const minuscule = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
export const habit = (c: Portee) => `boîte en ${minuscule(boites[c.boite].nom)}, bracelet en ${minuscule(bracelets[c.bracelet].nom)}`;

export const POIGNETS = ["chemise", "costume", "soie"] as const;
export type Poignet = (typeof POIGNETS)[number];
const POIGNET: Record<Poignet, string> = {
  chemise: "Avec une chemise d’été",
  costume: "Sous la manchette, avec un costume",
  soie: "Avec un chemisier en soie",
};

/** À chaque montre son poignet, et le côté où la photo laisse la place au texte. */
export const SCENES: Record<Modele["id"], { poignet: Poignet; texte: "gauche" | "droite" }> = {
  instant: { poignet: "chemise", texte: "gauche" },
  noir: { poignet: "costume", texte: "droite" },
  seance: { poignet: "soie", texte: "droite" },
};

/** Le même poignet, plus ou moins près : en entier, au plus près de la montre, ou en largeur. La photo de près existe dans les trois tailles. */
const fichier = (p: Poignet, vue: "large" | "pres" | "plan", c: Portee) => `${D}porte/${p}-${vue}-${c.modele}-${c.boite}-${c.bracelet}`;
export const large = (p: Poignet, c: Portee) => `${fichier(p, "large", c)}.webp`;
export const plan = (p: Poignet, c: Portee) => `${fichier(p, "plan", c)}.webp`;
export const pres = (c: Portee) => `${fichier("chemise", "pres", c)}-${c.taille ?? 39}.webp`;
export const studio = (vue: "trois-quarts" | "couche", c: Portee) => `${D}studio/${vue}-${c.modele}-${c.boite}-${c.bracelet}.webp`;
export const detail = (c: Pick<Choix, "boite" | "bracelet">) => `${D}studio/detail-${c.boite}-${c.bracelet}.webp`;

export function cliches(c: Portee): Cliche[] {
  const nom = nommer(c), h = habit(c);
  const porte = (p: Poignet): Cliche => ({ id: p, src: large(p, c), alt: `${nom} au poignet, ${h}`, legende: POIGNET[p] });
  const cote = nom === "Le Noir" ? "du Noir" : `de ${nom}`;
  return [
    porte("chemise"),
    { id: "trois-quarts", src: studio("trois-quarts", c), alt: `${nom} debout, de trois quarts, ${h}`, legende: "De trois quarts" },
    { id: "macro", src: `${D}studio/macro-${c.modele}-${c.boite}.webp`, alt: `Le mécanisme du cadran ${cote}, de très près`, legende: "Le cadran, de très près" },
    porte("costume"),
    { id: "couche", src: studio("couche", c), alt: `${nom} vue du côté de la couronne, ${h}`, legende: "Du côté de la couronne" },
    { id: "pres", src: pres(c), alt: `${nom} au poignet en ${c.taille ?? 39} mm, vue de près`, legende: `De près, en ${c.taille ?? 39}\u00a0mm` },
    ...(c.bracelet === "pellicule" ? [{ id: "ouvert", src: `${D}studio/ouvert-${c.modele}-${c.boite}.webp`, alt: `${nom} couchée sur le flanc, le bracelet en acier ouvert sur sa boucle papillon`, legende: "Le bracelet en acier, ouvert" }] : []),
    { id: "detail", src: detail(c), alt: `Le bracelet en ${minuscule(bracelets[c.bracelet].nom)}, de près`, legende: `Le bracelet en ${minuscule(bracelets[c.bracelet].nom)}` },
    porte("soie"),
    { id: "dos", src: `${D}studio/dos-${c.boite}-${c.bracelet}.webp`, alt: "Le dos de la montre, sa masse en forme de bobine et le nom de la maison", legende: "Le dos et la masse en bobine" },
  ];
}
