import { boites, COTES, METAL, mm, nomBracelet, nommer, parId, type Boite, type Bracelet, type Choix, type Modele } from "./catalogue";

/** Les photos d'une montre. Les fichiers sont faits par outils/montres/photos3.py et outils/porte ; leur nom suit les choix. */
export type Cliche = { id: string; src: string; alt: string; legende: string };
type Portee = Pick<Choix, "modele" | "bracelet">;

const D = "/images/5/";
const minuscule = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
export const habit = (c: Portee) => `boîte en ${minuscule(boites[METAL[c.modele]])}, bracelet en ${minuscule(nomBracelet(c.bracelet, METAL[c.modele]))}`;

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

export const large = (p: Poignet, c: Portee) => `${D}porte/${p}-${c.modele}-${c.bracelet}.webp`;
export const studio = (vue: "trois-quarts" | "couche" | "dos", c: Portee) => `${D}studio/${vue}-${c.modele}-${c.bracelet}.webp`;
/** un bracelet de près, avec sa boucle ou ses maillons de la couleur de la boîte */
export const detail = (c: { boite: Boite; bracelet: Bracelet }) => `${D}studio/detail-${c.boite}-${c.bracelet}.webp`;

/** Les trois poignets d'abord, `premier` en tête, puis le studio. Une photo portée n'est nulle part ailleurs dans la page. */
export function cliches(c: Portee, premier: Poignet = "chemise"): Cliche[] {
  const nom = nommer(c), h = habit(c), b = `Le bracelet en ${minuscule(nomBracelet(c.bracelet, METAL[c.modele]))}`;
  const porte = (p: Poignet): Cliche => ({ id: p, src: large(p, c), alt: `${nom} au poignet, ${h}`, legende: `${POIGNET[p]}. ${mm(COTES.diametre)}` });
  return [
    ...[premier, ...POIGNETS.filter((p) => p !== premier)].map(porte),
    { id: "trois-quarts", src: studio("trois-quarts", c), alt: `${nom} debout, de trois quarts, ${h}`, legende: "De trois quarts" },
    { id: "macro", src: `${D}studio/macro-${c.modele}.webp`, alt: `Le mécanisme du cadran ${parId(c.modele).de}, de très près`, legende: "Le cadran, de très près" },
    { id: "couche", src: studio("couche", c), alt: `${nom} vue du côté de la couronne, ${h}`, legende: "Du côté de la couronne" },
    ...(c.bracelet === "pellicule" ? [{ id: "ouvert", src: `${D}studio/ouvert-${c.modele}.webp`, alt: `${nom} couchée sur le flanc, ${minuscule(b)} ouvert sur sa boucle papillon`, legende: `${b}, ouvert` }] : []),
    { id: "detail", src: detail({ boite: METAL[c.modele], bracelet: c.bracelet }), alt: `${b}, de près`, legende: b },
    { id: "dos", src: studio("dos", c), alt: `Le dos ${parId(c.modele).de}, sa masse en forme de bobine et le nom de la maison`, legende: "Le dos et la masse en bobine" },
  ];
}
