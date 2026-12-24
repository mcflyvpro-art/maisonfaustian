// Décode les images des films hors de la page, pour que le défilement ne s'arrête jamais.
// Les films sont en noir et blanc : on ne garde que la lumière et la transparence, deux fois moins lourd qu'en couleur.
const fichiers = new Map();
let toile = null;

const lire = (url) => {
  if (!fichiers.has(url)) {
    const p = fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject(r.status)));
    p.catch(() => fichiers.delete(url));
    fichiers.set(url, p);
  }
  return fichiers.get(url);
};

const pixels = (image) => {
  const { width: largeur, height: hauteur } = image;
  if (!toile) toile = new OffscreenCanvas(largeur, hauteur).getContext("2d", { willReadFrequently: true });
  if (toile.canvas.width !== largeur || toile.canvas.height !== hauteur) Object.assign(toile.canvas, { width: largeur, height: hauteur });
  toile.clearRect(0, 0, largeur, hauteur);
  toile.drawImage(image, 0, 0);
  const s = toile.getImageData(0, 0, largeur, hauteur).data;
  const d = new Uint8Array(largeur * hauteur * 2);
  for (let i = 0, j = 0; j < d.length; i += 4, j += 2) {
    const a = s[i + 3];
    d[j] = a === 255 ? s[i + 1] : (s[i + 1] * a + 127) / 255;
    d[j + 1] = a;
  }
  return { donnees: d, largeur, hauteur };
};

onmessage = async ({ data: { url, decoder } }) => {
  try {
    const f = await lire(url);
    if (!decoder) return postMessage({ url });
    const bitmap = await createImageBitmap(f, { premultiplyAlpha: "premultiply" }).catch(() => createImageBitmap(f));
    if (typeof OffscreenCanvas === "function") {
      const image = pixels(bitmap);
      bitmap.close();
      return postMessage({ url, image }, [image.donnees.buffer]);
    }
    postMessage({ url, image: bitmap }, [bitmap]);
  } catch {
    postMessage({ url, echec: true });
  }
};
