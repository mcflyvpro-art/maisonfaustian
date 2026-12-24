// Décode les images du film hors de la page, pour que le défilement ne s'arrête jamais.
const fichiers = new Map();
const lire = (url) => {
  if (!fichiers.has(url)) {
    const p = fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject(r.status)));
    p.catch(() => fichiers.delete(url));
    fichiers.set(url, p);
  }
  return fichiers.get(url);
};
onmessage = async ({ data: { url, decoder } }) => {
  try {
    const f = await lire(url);
    if (!decoder) return postMessage({ url });
    const image = await createImageBitmap(f);
    postMessage({ url, image }, [image]);
  } catch {
    postMessage({ url, echec: true });
  }
};
