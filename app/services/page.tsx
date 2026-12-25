import type { Metadata } from "next";
import Link from "next/link";
import { Edito, Etapes } from "@/components/Blocs";
import Pan from "@/components/Pan";
import Vignette from "@/components/Vignette";
import Vue from "@/components/Vue";
import { article } from "@/lib/journal";
import { ROUAGE } from "@/lib/photos";

export const metadata: Metadata = { title: "Entretien et garantie", description: "Remonter, régler, nettoyer et faire réviser votre montre Maison Faustian. Ce que couvre la garantie de deux ans." };

export default async function Services() {
  const suite = await article("garder-une-montre-vingt-ans");
  return (
    <>
      <Pan className="ouverture">
        <Edito titre="Entretien et garantie" niveau={1} sens="droite" image={<Vue src={ROUAGE} alt="Un mouvement ouvert sur l’établi" ratio="4 / 5" forme="voute" position="42% 50%" preload />}>
          <p>Une montre automatique demande peu de soin. La porter est déjà la meilleure façon de l’entretenir.</p>
          <p>Voici les quelques gestes à connaître, le calendrier des révisions et ce que couvre la garantie.</p>
        </Edito>
      </Pan>

      <Pan className="aere">
        <h2 className="titre">La remettre en marche</h2>
        <Etapes etapes={[
          ["Remonter", "Couronne repoussée contre la boîte, tournez-la vers le haut une vingtaine de fois. La trotteuse repart dès les premiers tours."],
          ["Tirer", "Sortez la couronne d’un cran. Les secondes s’arrêtent : vous pouvez les caler sur une horloge."],
          ["Régler", "Avancez les aiguilles jusqu’à la bonne heure. Finissez toujours dans le sens de la marche."],
          ["Repousser", "Appuyez jusqu’au contact. C’est ce geste qui rend la montre étanche."],
        ]} />
      </Pan>

      <Pan ton="sombre" className="aere">
        <div className="regles">
          <h2 className="titre">Tous les jours</h2>
          <dl>
            <div><dt>L’eau</dt><dd>La pluie, la vaisselle, une baignade calme : oui. La plongée, la douche chaude, le sauna : non. Rincez l’acier à l’eau claire après la mer, et gardez le cuir au sec.</dd></div>
            <div><dt>Les aimants</dt><dd>Éloignez-la des enceintes, des étuis de téléphone et des fermoirs de sac. Une montre aimantée avance beaucoup. Cela se répare en quelques secondes.</dd></div>
            <div><dt>Les chocs</dt><dd>Retirez-la pour le tennis, le golf et le bricolage.</dd></div>
            <div><dt>La nuit</dt><dd>Posez-la à plat, ou sur le côté. Elle a 42 heures devant elle.</dd></div>
            <div><dt>Le nettoyage</dt><dd>Un chiffon doux pour la boîte. De l’eau tiède et un savon doux pour les bracelets en acier.</dd></div>
          </dl>
        </div>
      </Pan>

      <Pan className="aere">
        <h2 className="titre">Le calendrier</h2>
        <div className="tableau calendrier">
          <table>
            <thead><tr><th scope="col">Quand</th><th scope="col">Quoi</th><th scope="col">Pourquoi</th></tr></thead>
            <tbody>
              <tr><th scope="row">Chaque mois</th><td>Nettoyer le bracelet</td><td>La poussière et la crème solaire usent l’acier autant que le cuir.</td></tr>
              <tr><th scope="row">Chaque année</th><td>Contrôler l’étanchéité</td><td>Les joints sèchent. Utile surtout si vous nagez avec.</td></tr>
              <tr><th scope="row">Tous les deux ou trois ans</th><td>Changer un cuir porté chaque jour</td><td>Il se détend et finit par craquer près de la boucle.</td></tr>
              <tr><th scope="row">Tous les cinq ans</th><td>Réviser le mouvement</td><td>Démontage, nettoyage, huiles neuves, réglage, joints neufs.</td></tr>
            </tbody>
          </table>
        </div>
      </Pan>

      <Pan className="aere">
        <h2 className="titre">La garantie</h2>
        <div className="deux">
          <div>
            <h3>Couvert pendant deux ans</h3>
            <ul className="liste">
              <li>Le mouvement et son réglage</li>
              <li>La boîte, le verre s’il se décolle, la couronne</li>
              <li>Le cadran, les index et les aiguilles</li>
              <li>Le fermoir et les maillons des bracelets en acier</li>
            </ul>
          </div>
          <div>
            <h3>À votre charge</h3>
            <ul className="liste">
              <li>L’usure normale du cuir</li>
              <li>Les rayures et les chocs</li>
              <li>L’eau entrée par une couronne restée tirée</li>
              <li>Une montre ouverte par un autre atelier que le nôtre</li>
            </ul>
          </div>
        </div>
        <p className="suite">La garantie légale de conformité s’applique pendant deux ans à compter de la livraison. <Link className="lien-texte" href="/conditions-de-vente">Conditions de vente</Link></p>
      </Pan>

      <Pan className="aere serre">{suite && <Vignette a={suite} forme="une" />}</Pan>
    </>
  );
}
