/**
 * Prépare chaque image en plusieurs largeurs, avant la construction du site (`npm run build`).
 * Le visiteur reçoit un simple fichier, tout de suite : rien n'est calculé à la demande, et changer de couleur est immédiat.
 * Sortie : public/i/<largeur>/<chemin>. Une largeur plus grande que l'original n'est pas écrite, next.config.ts renvoie alors l'original.
 */
import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, rm, writeFile, access } from "node:fs/promises";
import { cpus } from "node:os";
import { dirname, join, relative } from "node:path";
import sharp from "sharp";
import { LARGEURS } from "../lib/largeurs.mjs";

const SOURCE = "public/images", SORTIE = "public/i", RESERVE = ".next/cache/tailles", REGLAGE = "2";
const existe = (f) => access(f).then(() => true, () => false);
const lister = async (d) => (await Promise.all((await readdir(d, { withFileTypes: true })).map((e) => (e.isDirectory() ? lister(join(d, e.name)) : [join(d, e.name)])))).flat();

await rm(SORTIE, { recursive: true, force: true });
await mkdir(RESERVE, { recursive: true });
sharp.concurrency(1);
const images = (await lister(SOURCE)).filter((f) => f.endsWith(".webp"));
let faites = 0, reprises = 0;
async function faire(f) {
  const octets = await readFile(f), cle = createHash("sha1").update(REGLAGE).update(octets).digest("hex"), { width = 0 } = await sharp(octets).metadata();
  for (const l of LARGEURS) {
    if (l >= width) break;
    const but = join(SORTIE, String(l), relative(SOURCE, f)), garde = join(RESERVE, `${cle}-${l}.webp`);
    await mkdir(dirname(but), { recursive: true });
    if (await existe(garde)) reprises++;
    else { await writeFile(garde, await sharp(octets).resize(l, null, { kernel: "lanczos3" }).webp({ quality: l <= 640 ? 84 : 82, effort: 4, smartSubsample: true }).toBuffer()); faites++; }
    await copyFile(garde, but);
  }
}
const file = [...images];
await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, async () => { while (file.length) await faire(file.pop()); }));
console.log(`Images : ${images.length} photos, ${faites} tailles calculées, ${reprises} reprises.`);
