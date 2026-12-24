import type { Metadata } from "next";
import Link from "next/link";
import Eclate from "@/components/Eclate";
import Pan from "@/components/Pan";
import Photo from "@/components/Photo";

export const metadata: Metadata = { title: "Savoir-faire", description: "Le mouvement, l’acier, le verre et le cuir des montres Maison Faustian." };

export default function SavoirFaire() {
  return (
    <>
      <Pan ton="sombre" className="plein plein-ombre">
        <Photo src="/images/mouvement.webp" mobile="/images/mouvement-mobile.webp" alt="Le mouvement automatique et sa masse oscillante" preload />
        <div className="plein-texte"><h1>Savoir-faire</h1></div>
      </Pan>
      <Pan className="pan-eclate"><Eclate /></Pan>
      <Pan ton="sombre" className="matiere">
        <h2>Le mouvement</h2>
        <p>
          Il se remonte tout seul. À chaque geste, la masse oscillante tourne sur ses neuf billes d’acier et retend le
          ressort. Le balancier bat huit fois par seconde.
        </p>
        <dl>
          <div><dt>Remontage</dt><dd>Automatique, dans les deux sens</dd></div>
          <div><dt>Fréquence</dt><dd>28 800 alternances par heure</dd></div>
          <div><dt>Rubis</dt><dd>26</dd></div>
          <div><dt>Réserve de marche</dt><dd>42 heures</dd></div>
          <div><dt>Décor</dt><dd>Côtes de Genève, platine perlée</dd></div>
        </dl>
      </Pan>
      <Pan ton="sombre" className="plein plein-ombre">
        <Photo src="/images/esterel-macro.webp" mobile="/images/esterel-riz.webp" alt="Les facettes des index et la boîte noire" />
        <div className="plein-texte">
          <h2>L’acier et la lumière</h2>
          <p>Chaque aiguille a deux facettes, l’une polie, l’autre satinée. Quand l’une s’éteint, l’autre s’allume.</p>
        </div>
      </Pan>
      <Pan ton="sombre" className="plein plein-milieu">
        <Photo src="/images/cuir-large.webp" mobile="/images/cuir.webp" alt="Les coutures d’un bracelet en cuir noir" />
        <div className="plein-texte">
          <h2>Le cuir</h2>
          <p>Du veau pleine fleur, paré à la main, avec une doublure en cuir naturel.</p>
          <Link className="lien" href="/bracelets">Voir les bracelets</Link>
        </div>
      </Pan>
    </>
  );
}
