import type { Metadata } from "next";
import Page from "@/components/Page";

export const metadata: Metadata = { title: "Questions fréquentes" };

const questions: [string, string][] = [
  ["Quelle taille choisir ?", "Mesurez votre poignet avec un mètre de couturière. Jusqu’à 16 cm, prenez la 36. De 15 à 18 cm, la 38. Au-delà, la 40. La page « Trouver sa taille » montre la montre en grandeur réelle."],
  ["Faut-il remonter la montre ?", "Non, si vous la portez. Le mouvement se remonte avec vos gestes et garde 42 heures d’avance."],
  ["Est-elle précise ?", "Un mouvement mécanique prend ou perd quelques secondes par jour. C’est normal, et cela se règle."],
  ["Peut-on nager avec ?", "Elle est prévue pour 50 mètres : la pluie, la vaisselle, une baignade calme. Pas la plongée. Sur un bracelet en cuir, évitez l’eau."],
  ["Peut-on changer le bracelet ?", "Oui, sans outil. Prenez du 18 mm pour la montre de 36, du 20 mm pour les 38 et 40."],
  ["Que peut-on graver ?", "Seize signes au dos, sur l’anneau du fond : des initiales, une date, un prénom."],
  ["Où sont faites les montres ?", "La page « Les ateliers » décrit chaque étape. Les lieux définitifs seront confirmés avant l’ouverture de la boutique."],
];

export default function Questions() {
  return (
    <Page titre="Questions fréquentes">
      <div className="questions">
        {questions.map(([q, r]) => (
          <details key={q} name="questions"><summary>{q}</summary><p>{r}</p></details>
        ))}
      </div>
    </Page>
  );
}
