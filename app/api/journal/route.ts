import { revalidatePath } from "next/cache";
import { aujourdhui, prevu } from "@/lib/journal";
import { ecrire } from "@/lib/journal-auto";
import { articlesAuto, essaisEpuises, magasinPret, ranger } from "@/lib/journal-magasin";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

/**
 * Appelée chaque lundi matin par Vercel (voir vercel.json). Elle n'écrit que si la semaine est vide : l'appeler plusieurs
 * fois de suite ne publie rien de plus. `?essai` montre un article sans le ranger, et ne marche pas sur le site public.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ etat: "refusé" }, { status: 401 });
  const jour = aujourdhui();
  const essai = new URL(req.url).searchParams.has("essai") && process.env.VERCEL_ENV !== "production";
  try {
    if (!essai) {
      if (!magasinPret()) return Response.json({ etat: "aucun espace de rangement relié : créer un Blob dans Vercel, onglet Storage" });
      if (prevu(jour)) return Response.json({ etat: "un article écrit à la main paraît cette semaine" });
    }
    const autos = await articlesAuto();
    if (!essai && autos.some((a) => Date.parse(jour) - Date.parse(a.date) < 6 * 864e5)) return Response.json({ etat: "déjà un article cette semaine" });
    if (!essai && (await essaisEpuises(jour))) return Response.json({ etat: "trois essais aujourd’hui, on attend demain" });
    const a = await ecrire(jour, autos.map((x) => x.slug));
    if (essai) return Response.json(a);
    await ranger(a);
    for (const p of ["/", "/journal"]) revalidatePath(p);
    return Response.json({ etat: "publié", titre: a.titre, slug: a.slug });
  } catch (e) {
    console.error("journal", e);
    return Response.json({ etat: "rien publié", raison: e instanceof Error ? e.message : "inconnue" }, { status: 500 });
  }
}
