/** Ferme un <dialog> en jouant sa sortie (voir [data-sort] dans globals.css). */
export function fermerDialogue(d: HTMLDialogElement | null | undefined) {
  if (!d?.open || d.dataset.sort) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return d.close();
  d.dataset.sort = "1";
  setTimeout(() => {
    delete d.dataset.sort;
    d.close();
  }, 300);
}
