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

/** Le poignet que chaque montre montre en premier, et le côté du texte à côté de sa pièce de cinéma. */
export const SCENES: Record<Modele["id"], { poignet: Poignet; texte: "gauche" | "droite" }> = {
  instant: { poignet: "chemise", texte: "gauche" },
  noir: { poignet: "costume", texte: "droite" },
  seance: { poignet: "soie", texte: "droite" },
};

/** Chaque taille a sa propre photo : la boîte change de cotes, le poignet reste le même. */
export const large = (p: Poignet, c: Portee) => `${D}porte/${p}-large-${c.modele}-${c.boite}-${c.bracelet}-${c.taille ?? 39}.webp`;
export const studio = (vue: "trois-quarts" | "couche", c: Portee) => `${D}studio/${vue}-${c.modele}-${c.boite}-${c.bracelet}.webp`;
export const detail = (c: Pick<Choix, "boite" | "bracelet">) => `${D}studio/detail-${c.boite}-${c.bracelet}.webp`;

/** Les trois poignets d'abord, `premier` en tête, puis le studio. Une photo portée n'est nulle part ailleurs dans la page. */
export function cliches(c: Portee, premier: Poignet = "chemise"): Cliche[] {
  const nom = nommer(c), h = habit(c);
  const porte = (p: Poignet): Cliche => ({ id: p, src: large(p, c), alt: `${nom} en ${c.taille ?? 39} mm au poignet, ${h}`, legende: `${POIGNET[p]}. ${c.taille ?? 39}\u00a0mm` });
  const cote = nom === "Le Noir" ? "du Noir" : `de ${nom}`;
  return [
    ...[premier, ...POIGNETS.filter((p) => p !== premier)].map(porte),
    { id: "trois-quarts", src: studio("trois-quarts", c), alt: `${nom} debout, de trois quarts, ${h}`, legende: "De trois quarts" },
    { id: "macro", src: `${D}studio/macro-${c.modele}-${c.boite}.webp`, alt: `Le mécanisme du cadran ${cote}, de très près`, legende: "Le cadran, de très près" },
    { id: "couche", src: studio("couche", c), alt: `${nom} vue du côté de la couronne, ${h}`, legende: "Du côté de la couronne" },
    ...(c.bracelet === "pellicule" ? [{ id: "ouvert", src: `${D}studio/ouvert-${c.modele}-${c.boite}.webp`, alt: `${nom} couchée sur le flanc, le bracelet en acier ouvert sur sa boucle papillon`, legende: "Le bracelet en acier, ouvert" }] : []),
    { id: "detail", src: detail(c), alt: `Le bracelet en ${minuscule(bracelets[c.bracelet].nom)}, de près`, legende: `Le bracelet en ${minuscule(bracelets[c.bracelet].nom)}` },
    { id: "dos", src: `${D}studio/dos-${c.boite}-${c.bracelet}.webp`, alt: "Le dos de la montre, sa masse en forme de bobine et le nom de la maison", legende: "Le dos et la masse en bobine" },
  ];
}
