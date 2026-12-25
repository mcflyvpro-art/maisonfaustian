export const RUBRIQUES = ["Horlogerie", "Cinéma", "Le Sud", "Conseils"] as const;
export type Rubrique = (typeof RUBRIQUES)[number];

export const dateLongue = (d: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`)).replace(/^1 /, "1er ");
