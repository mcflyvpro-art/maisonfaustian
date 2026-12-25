import { getVercelOidcToken } from "@vercel/oidc";
import type { Article } from "./journal";
import type { Rubrique } from "./rubriques";

/**
 * Le journal qui s'écrit seul.
 *
 *   1. on prend le prochain sujet de la liste, avec ses pages Wikipédia ;
 *   2. un modèle écrit l'article à partir de ces pages, et de rien d'autre ;
 *   3. un second passage compare chaque phrase aux pages, et retire ce qui n'y est pas ;
 *   4. l'article n'est gardé que s'il reste assez de matière et s'il respecte le ton de la maison.
 *
 * Pour changer ce que le journal raconte, il suffit de modifier SUJETS.
 */
type Sujet = { titre: string; angle: string; rubrique: Rubrique; pages: string[]; dessin: string; alt: string };

const s = (rubrique: Rubrique, titre: string, angle: string, pages: string[], dessin: string, alt: string): Sujet => ({ rubrique, titre, angle, pages, dessin, alt });

export const SUJETS: Sujet[] = [
  s("Horlogerie", "Abraham-Louis Breguet et la gravité", "Pourquoi il a inventé le tourbillon, et à quoi il servait dans une montre de poche.", ["Tourbillon (horlogerie)", "Abraham-Louis Breguet"], "balancier", "Un balancier et son pont, dessinés au crayon"),
  s("Cinéma", "Mon oncle, une maison contre un homme", "La villa Arpel, les bruits, et ce que Tati fait dire aux objets.", ["Mon oncle", "Jacques Tati"], "ecran", "Un petit cadran blanc cerclé d’acier, au crayon"),
  s("Le Sud", "Marcel Pagnol tourne dehors", "Un auteur de théâtre qui emmène sa caméra dans les collines d’Aubagne et de Marseille.", ["Marcel Pagnol", "La Femme du boulanger (film)"], "bobine-haut", "Une bobine de film vue de trois quarts, au crayon"),
  s("Horlogerie", "John Harrison et la longitude", "Un charpentier cherche une horloge qui ne se trompe pas en mer.", ["John Harrison (horloger)", "Longitude"], "platine", "La platine d’une montre, dessinée au crayon"),
  s("Cinéma", "Cléo attend jusqu’à sept heures", "Un film d’Agnès Varda qui se passe presque en temps réel dans Paris.", ["Cléo de 5 à 7", "Agnès Varda"], "aiguilles", "Deux aiguilles de montre, au crayon"),
  s("Horlogerie", "Le quartz et les années noires", "Comment une montre à pile a failli faire disparaître les autres.", ["Crise du quartz", "Montre à quartz"], "rouage", "Un train d’engrenages, dessiné au crayon"),
  s("Cinéma", "Charlot dans les engrenages", "Les Temps modernes, l’usine, et l’horloge du générique.", ["Les Temps modernes", "Charlie Chaplin"], "croix-seule", "Une croix de Malte en acier, au crayon"),
  s("Le Sud", "Les roues de L’Isle-sur-la-Sorgue", "Une ville bâtie sur l’eau, et des roues qui faisaient tourner ses ateliers.", ["L'Isle-sur-la-Sorgue", "Sorgue (rivière)"], "roue", "Une roue dentée ajourée, au crayon"),
  s("Horlogerie", "Gérald Genta, une nuit pour dessiner une montre", "Le dessinateur derrière des montres en acier que tout le monde reconnaît.", ["Gérald Genta", "Audemars Piguet"], "lunette", "Une lunette de montre crantée, au crayon"),
  s("Cinéma", "Kurosawa et la pluie", "Rashōmon, la forêt, la lumière qui passe entre les feuilles.", ["Rashōmon (film)", "Akira Kurosawa"], "obturateur", "Le demi-disque d’un obturateur, au crayon"),
  s("Horlogerie", "L’échappement, le tic-tac", "La pièce qui laisse passer le temps une dent après l’autre.", ["Échappement (horlogerie)", "Échappement à ancre"], "echappement", "Une petite roue d’échappement, au crayon"),
  s("Le Sud", "Cannes, premier festival", "Un festival prévu en 1939, et qui n’ouvre pour de bon qu’en 1946.", ["Festival de Cannes", "Festival de Cannes 1939"], "bobine-bas", "Une bobine de film presque pleine, au crayon"),
  s("Horlogerie", "Le verre saphir", "D’où vient ce cristal, et pourquoi on le met sur les montres.", ["Saphir synthétique", "Procédé Verneuil"], "verre", "Un verre de montre bombé, au crayon"),
  s("Cinéma", "Jean Cocteau passe à travers les miroirs", "Les trucages d’Orphée et de La Belle et la Bête.", ["Orphée (film, 1950)", "La Belle et la Bête (film, 1946)"], "gradins", "Les gradins noirs d’un rehaut, au crayon"),
  s("Horlogerie", "Antoine LeCoultre et le millionième de mètre", "Un horloger du Jura mesure plus petit que tout le monde.", ["Antoine LeCoultre", "Jaeger-LeCoultre"], "couronne", "Une couronne de montre cannelée, au crayon"),
  s("Le Sud", "Le mistral", "Un vent qui a dessiné les villages, les cyprès et le caractère des gens.", ["Mistral (vent)", "Vallée du Rhône"], "masse", "La masse d’une montre en forme de bobine, au crayon"),
  s("Cinéma", "Georges Méliès, magicien", "Un homme de théâtre découvre qu’une caméra qui s’arrête fait disparaître les gens.", ["Georges Méliès", "Le Voyage dans la Lune (film, 1902)"], "doigt", "Le doigt qui pousse la croix de Malte, au crayon"),
  s("Horlogerie", "Christian Huygens et le pendule", "En 1656, l’heure devient enfin précise.", ["Christian Huygens", "Horloge à pendule"], "coq", "Le pont d’un balancier, au crayon"),
  s("Cinéma", "Metropolis et l’horloge à dix heures", "Fritz Lang invente une ville où les ouvriers se battent avec un cadran.", ["Metropolis (film, 1927)", "Fritz Lang"], "tour", "Un anneau des heures, au crayon"),
  s("Le Sud", "Bastia et ses tours", "Des tours rondes tout le long du cap Corse, pour voir venir les bateaux.", ["Tours génoises en Corse", "Bastia"], "boite", "Une boîte de montre ronde, sans cornes, au crayon"),
  s("Horlogerie", "La montre passe au poignet", "D’un bijou de femme à un outil de pilote.", ["Montre-bracelet", "Alberto Santos-Dumont"], "bracelet", "Un bracelet en forme de pellicule, au crayon"),
  s("Cinéma", "La Haine, vingt-quatre heures", "Une journée en noir et blanc, et une montre qui s’affiche entre les scènes.", ["La Haine (film)", "Mathieu Kassovitz"], "fenetre", "La petite fenêtre où passe un ruban d’acier, au crayon"),
  s("Horlogerie", "Besançon, capitale de la montre", "Des Suisses, une école, puis une usine occupée.", ["Horlogerie à Besançon", "Lip"], "mouvement", "Le mouvement d’une montre, au crayon"),
  s("Cinéma", "L’ombre du troisième homme", "Vienne la nuit, des pavés mouillés, et une caméra penchée.", ["Le Troisième Homme", "Carol Reed"], "fond", "Le fond d’une montre et ses six vis, au crayon"),
];

const REGLES = `Tu écris pour le journal de Maison Faustian, une petite marque de montres française fondée par deux amis passionnés de cinéma.
Ton : simple, concret, un peu malicieux, comme quelqu'un qui raconte à un ami. Phrases courtes et de longueurs variées. Français soigné, accents et apostrophes courbes (’).
Interdits : le tiret long ou demi-long, les listes, les slogans, les questions rhétoriques, les phrases du type « ce n'est pas X, c'est Y », les groupes de trois adjectifs, les mots « véritable », « incontournable », « fascinant », « témoigne », « au cœur de », « plonger », « intemporel », « emblématique ».
Ne parle jamais de la marque, de ses montres, ni de ses fondateurs. Ne cite aucun extrait de dialogue ni de livre.
Tu n'as le droit d'utiliser QUE les faits présents dans les sources. Si une date ou un nom n'y est pas, tu ne l'écris pas.`;

const WIKI = "https://fr.wikipedia.org";

async function lirePages(pages: string[]) {
  const appel = async (plus: Record<string, string>) => {
    const q = new URLSearchParams({ action: "query", prop: "extracts", explaintext: "1", redirects: "1", format: "json", formatversion: "2", exlimit: "1", ...plus });
    const r = await fetch(`${WIKI}/w/api.php?${q}`, { headers: { "User-Agent": "MaisonFaustian/1.0 (https://maisonfaustian.vercel.app)" }, cache: "no-store" });
    const p = (await r.json())?.query?.pages?.[0] as { title?: string; extract?: string } | undefined;
    return p?.extract ? { titre: p.title!, texte: p.extract.replace(/\n{2,}/g, "\n").slice(0, 16000) } : null;
  };
  // le titre exact d'abord ; s'il a changé, la meilleure réponse de la recherche
  const textes = await Promise.all(pages.map(async (t) => (await appel({ titles: t })) ?? appel({ generator: "search", gsrsearch: t, gsrlimit: "1" })));
  const bons = textes.filter((t) => t !== null && t.texte.length > 700) as { titre: string; texte: string }[];
  if (!bons.length) throw new Error("sources introuvables");
  return bons;
}

async function demander(systeme: string, message: string) {
  const cle = process.env.AI_GATEWAY_API_KEY ?? (await getVercelOidcToken());
  const r = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.JOURNAL_MODELE ?? "anthropic/claude-sonnet-5.6", max_tokens: 6000, messages: [{ role: "system", content: systeme }, { role: "user", content: message }] }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`modèle : ${r.status} ${(await r.text()).slice(0, 200)}`);
  const t: string = (await r.json()).choices?.[0]?.message?.content ?? "";
  return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
}

const FORME = `Réponds uniquement avec un objet JSON : {"titre": string (moins de 55 signes), "resume": string (une phrase, moins de 95 signes), "corps": [{"p": string} | {"h": string}]}.
Le corps compte de six à neuf paragraphes et deux ou trois intertitres courts, 380 à 520 mots en tout. Il commence par un paragraphe, jamais par un intertitre, et se termine sur un fait ou une image, pas sur une morale.`;

const propre = (t: unknown) => String(t ?? "").replace(/\s*[—–]\s*/g, ", ").replace(/'/g, "’").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const slugifier = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Écrit l'article du prochain sujet. Lève une erreur plutôt que de rendre un texte douteux. */
export async function ecrire(date: string, dejaParus: string[]): Promise<Article> {
  const sujet = SUJETS.find((x) => !dejaParus.some((d) => d.includes(slugifier(x.titre)) || d === x.titre));
  if (!sujet) throw new Error("tous les sujets ont été traités : en ajouter dans lib/journal-auto.ts");
  const pages = await lirePages(sujet.pages);
  const sources = pages.map((p) => `### ${p.titre}\n${p.texte}`).join("\n\n");
  const brouillon = await demander(REGLES, `Sujet : ${sujet.titre}\nAngle : ${sujet.angle}\n\n${FORME}\n\nSOURCES\n${sources}`);
  // relecture : une autre question, posée sans le brouillon d'intentions, seulement le texte et les sources
  const relu = await demander(
    `Tu vérifies des articles avant publication. Tu compares chaque affirmation de l'article aux sources. Tu corriges ce qui est inexact et tu retires ce qui n'est pas dans les sources, sans rien ajouter. Tu gardes le ton et la longueur autant que possible.\n${REGLES}`,
    `ARTICLE\n${JSON.stringify(brouillon)}\n\nSOURCES\n${sources}\n\n${FORME}\nAjoute au même objet une clé "retire" : la liste des affirmations que tu as corrigées ou retirées.`,
  );
  const corps = (relu.corps as Record<string, unknown>[]).map((b) => ("h" in b ? { h: propre(b.h) } : { p: propre(b.p) })).filter((b) => ("h" in b ? b.h : b.p));
  const mots = corps.reduce((n, b) => n + ("p" in b && b.p ? b.p.split(" ").length : 0), 0);
  if (!propre(relu.titre) || corps.length < 6 || mots < 240) throw new Error(`article trop mince (${mots} mots)`);
  return {
    slug: slugifier(sujet.titre), date, rubrique: sujet.rubrique, titre: propre(relu.titre), resume: propre(relu.resume), minutes: Math.max(2, Math.round(mots / 190)),
    image: `/images/3/dessin/piece-${sujet.dessin}.webp`, alt: sujet.alt, dessin: true, corps: corps as Article["corps"], auto: true,
    source: { nom: `${pages[0].titre}, Wikipédia`, href: `${WIKI}/wiki/${encodeURIComponent(pages[0].titre.replace(/ /g, "_"))}` },
  };
}
