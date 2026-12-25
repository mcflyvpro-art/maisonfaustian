import { get, list, put } from "@vercel/blob";
import { cache } from "react";
import type { Article } from "./journal";

/**
 * Le rangement des articles écrits par le site : un fichier par article, dans un espace Vercel Blob privé.
 * Tant que cet espace n'est pas relié au projet, le journal ne montre que les articles écrits à la main.
 */
export const magasinPret = () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

export const articlesAuto = cache(async (): Promise<Article[]> => {
  if (!magasinPret()) return [];
  try {
    const { blobs } = await list({ prefix: "journal/", limit: 400 });
    const lus = await Promise.all(blobs.map(async (b) => {
      try {
        const f = await get(b.pathname, { access: "private" });
        return f?.stream ? ((await new Response(f.stream).json()) as Article) : null;
      } catch {
        return null;
      }
    }));
    return lus.filter((a): a is Article => !!a?.slug && Array.isArray(a.corps));
  } catch {
    return [];
  }
});

export const ranger = (a: Article) =>
  put(`journal/${a.date}-${a.slug}.json`, JSON.stringify(a), { access: "private", contentType: "application/json", addRandomSuffix: false });

/** Un article raté coûte un appel : pas plus de trois essais par jour, quel que soit celui qui appelle l'adresse. */
export async function essaisEpuises(jour: string) {
  const { blobs } = await list({ prefix: `essais/${jour}`, limit: 3 });
  if (blobs.length >= 3) return true;
  await put(`essais/${jour}.txt`, "essai", { access: "private", addRandomSuffix: true });
  return false;
}
