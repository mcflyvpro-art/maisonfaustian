import Link from "next/link";

export default function Introuvable() {
  return (
    <section className="promesse introuvable" data-ton="clair">
      <h1>Cette page n’existe pas.</h1>
      <Link className="lien" href="/montres">Voir les montres</Link>
    </section>
  );
}
