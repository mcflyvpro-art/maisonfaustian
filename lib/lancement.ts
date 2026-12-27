/**
 * Le lancement du site : un rideau noir reste devant la page tant que la montre n'est pas entièrement prête.
 * Chaque scène de l'accueil dit ici quand elle a fini ; le rideau (components/Lancement.tsx) écoute.
 */
export type Etat = "trace" | "plein" | "leve" | "fini";
const prets = new Set<string>();
const amis = new Set<() => void>();
const dire = () => [...amis].forEach((f) => f());

export const lancement = {
  /** sans rideau (toutes les autres pages, ou un retour à l'accueil), rien n'attend */
  etat: "fini" as Etat,
  /** le visiteur est déjà entré : le rideau ne revient pas quand il change de page */
  passe: false,
  get devant() { return this.etat === "trace" || this.etat === "plein"; },
  changer(e: Etat) { this.etat = e; dire(); },
  a(cle: string) { return prets.has(cle); },
  pret(cle: string) { prets.add(cle); dire(); },
  ecouter(f: () => void) { amis.add(f); return () => void amis.delete(f); },
  /** se résout dès que `test` est vrai */
  quand(test: () => boolean) {
    return new Promise<void>((ok) => {
      if (test()) return ok();
      const fin = this.ecouter(() => { if (test()) { fin(); ok(); } });
    });
  },
  attendre(...cles: string[]) { return this.quand(() => cles.every((c) => prets.has(c))); },
};
export const dodo = (ms: number) => new Promise<void>((ok) => setTimeout(ok, Math.max(0, ms)));
