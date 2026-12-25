/** L'adresse d'une image à une largeur donnée. Les fichiers sont préparés par outils/tailles.mjs. */
export default function chargeur({ src, width }: { src: string; width: number }) {
  if (src.startsWith("/images/") && src.endsWith(".webp")) return `/i/${width}${src.slice(7)}`;
  if (src.startsWith("https://images.unsplash.com/")) return src.replace(/([?&])w=\d+/, `$1w=${width}`);
  return `${src}${src.includes("?") ? "&" : "?"}l=${width}`;
}
