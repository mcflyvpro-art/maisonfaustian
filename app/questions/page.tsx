import type { Metadata } from "next";
import Link from "next/link";
import Page from "@/components/Page";

export const metadata: Metadata = { title: "Questions fréquentes" };

const groupes: [string, [string, string][]][] = [
  ["Choisir", [
    ["Quelle est la taille des montres ?", "39 mm pour les trois, et 47 mm d’une corne à l’autre. Elles vont à un poignet de 15 cm de tour et plus. La page « La taille » les montre en grandeur réelle."],
    ["Quelle différence entre les trois montres ?", "Le mécanisme, et le métal. L’Instant, en acier, fait avancer ses minutes avec une croix de Malte. Le Noir, en acier noir, cache la moitié de ses roues derrière un disque. La Séance, en bronze, montre sa réserve de marche avec un film qui passe d’une bobine à l’autre. La forme de la boîte est la même."],
    ["Sont-elles pour les hommes ou pour les femmes ?", "Les deux. À 39 mm, elles passent sous une manchette et restent à leur place sur un poignet fin."],
    ["Peut-on les essayer ?", "Un salon d’essayage est prévu. En attendant, vous avez quatorze jours pour essayer la montre chez vous et la renvoyer."],
  ]],
  ["Porter", [
    ["Faut-il remonter la montre ?", "Non, si vous la portez. Le mouvement se remonte avec vos gestes et garde au moins 42 heures d’avance."],
    ["Le bronze change-t-il de couleur ?", "Oui, et c’est pour cela qu’on le choisit. Il fonce au contact de l’air et de la peau. Un chiffon doux suffit à l’entretenir."],
    ["Est-elle précise ?", "Un mouvement mécanique prend ou perd quelques secondes par jour. C’est normal, et cela se règle."],
    ["Peut-on nager avec ?", "Elle est prévue pour 50 mètres : la pluie, la vaisselle, une baignade calme. Pas la plongée. Sur un bracelet en cuir, évitez l’eau."],
    ["Pourquoi n’y a-t-il pas la date ?", "Il n’y avait plus de place, et nous avions mieux à montrer."],
    ["Pourquoi avance-t-elle tout d’un coup ?", "Elle est probablement aimantée. Un horloger la remet d’aplomb en quelques secondes."],
  ]],
  ["Bracelets et pièces", [
    ["Peut-on changer le bracelet ?", "Oui. Il tient entre les cornes par deux barrettes, et l’outil est dans l’écrin. Les cuirs vont sur les trois montres, l’acier sur L’Instant et Le Noir."],
    ["Peut-on prendre plusieurs bracelets ?", "Oui, et c’est moins cher avec la montre : 70 € le cuir au lieu de 110 €, 190 € l’acier au lieu de 290 €. Si vous les prenez tous, vous payez encore 40 € de moins, ou 20 € pour La Séance."],
    ["Peut-on changer la couronne ?", "Oui, en acier, en acier noir ou en bronze. Elle est vissée sur la tige du mouvement : nous la posons à l’atelier, puis nous contrôlons l’étanchéité."],
  ]],
  ["Commander", [
    ["Où sont faites les montres ?", "La page « Les ateliers » décrit chaque étape. Les lieux définitifs seront confirmés avant l’ouverture de la boutique."],
    ["Quand la boutique ouvre-t-elle ?", "Elle est en préparation. Les montres, les prix et les caractéristiques peuvent encore changer, et aucune commande n’est possible pour l’instant."],
    ["Peut-on rendre un bracelet et garder la montre ?", "Oui, pendant quatorze jours. Nous remboursons le prix payé pour lui."],
  ]],
];

export default function Questions() {
  return (
    <Page titre="Questions fréquentes" large>
      {groupes.map(([titre, questions]) => (
        <section className="questions" key={titre}>
          <h2 className="titre">{titre}</h2>
          <div>
            {questions.map(([q, r]) => <details key={q} name="questions"><summary>{q}</summary><p>{r}</p></details>)}
          </div>
        </section>
      ))}
      <p className="suite">Vous ne trouvez pas ? <Link className="lien-texte" href="/contact">Écrivez-nous</Link></p>
    </Page>
  );
}
