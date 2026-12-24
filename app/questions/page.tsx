import type { Metadata } from "next";
import Link from "next/link";
import Page from "@/components/Page";

export const metadata: Metadata = { title: "Questions fréquentes" };

const groupes: [string, [string, string][]][] = [
  ["Choisir", [
    ["Quelle taille choisir ?", "Mesurez votre poignet avec un mètre de couturière. Jusqu’à 16 cm, prenez la 36. De 15 à 18 cm, la 38. Au-delà, la 40. La page « Trouver sa taille » montre la montre en grandeur réelle."],
    ["Quelle différence entre les trois montres ?", "Le cadran, la couleur de la boîte et le cuir. La Rade a en plus une petite seconde à six heures. La boîte et le mouvement sont les mêmes."],
    ["Sont-elles pour les hommes ou pour les femmes ?", "Les deux. Les trois tailles existent pour chaque montre, au même prix."],
    ["Peut-on les essayer ?", "Un salon d’essayage est prévu. En attendant, vous avez quatorze jours pour essayer la montre chez vous et la renvoyer."],
  ]],
  ["Porter", [
    ["Faut-il remonter la montre ?", "Non, si vous la portez. Le mouvement se remonte avec vos gestes et garde 42 heures d’avance."],
    ["Est-elle précise ?", "Un mouvement mécanique prend ou perd quelques secondes par jour. C’est normal, et cela se règle."],
    ["Peut-on nager avec ?", "Elle est prévue pour 50 mètres : la pluie, la vaisselle, une baignade calme. Pas la plongée. Sur un bracelet en cuir, évitez l’eau."],
    ["Pourquoi n’y a-t-il pas la date ?", "Pour garder un cadran entier. Un guichet coupe un index, et il faut le corriger cinq fois par an."],
    ["Pourquoi avance-t-elle tout d’un coup ?", "Elle est probablement aimantée. Un horloger la remet d’aplomb en quelques secondes."],
  ]],
  ["Personnaliser", [
    ["Peut-on changer le bracelet ?", "Oui, sans outil. Prenez du 18 mm pour la montre de 36, du 20 mm pour les 38 et 40."],
    ["Que peut-on graver ?", "Seize signes au dos, sur l’anneau du fond : des initiales, une date, un prénom."],
    ["Peut-on faire graver une montre déjà achetée ?", "Oui, en nous la renvoyant. Écrivez-nous d’abord, nous vous dirons le délai."],
  ]],
  ["Commander", [
    ["Où sont faites les montres ?", "La page « Les ateliers » décrit chaque étape. Les lieux définitifs seront confirmés avant l’ouverture de la boutique."],
    ["Quand la boutique ouvre-t-elle ?", "Elle est en préparation. Les montres, les prix et les caractéristiques peuvent encore changer, et aucune commande n’est possible pour l’instant."],
    ["Peut-on renvoyer une montre gravée ?", "Non, car elle est faite pour vous. Elle garde sa garantie de deux ans."],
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
