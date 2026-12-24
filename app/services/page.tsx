import type { Metadata } from "next";
import Page from "@/components/Page";

export const metadata: Metadata = { title: "Entretien et garantie" };

export default function Services() {
  return (
    <Page titre="Entretien et garantie">
      <h2>Tous les jours</h2>
      <p>Une montre automatique vit au poignet. Posée plus de 42 heures, elle s’arrête : tournez la couronne une vingtaine de fois et remettez-la à l’heure.</p>
      <p>Essuyez l’acier avec un chiffon doux. Évitez l’eau sur le cuir, et rincez l’acier à l’eau claire après la mer.</p>
      <h2>Changer de bracelet</h2>
      <p>Les pompes des bracelets se retirent à la main. Aucun outil n’est nécessaire.</p>
      <h2>La révision</h2>
      <p>Tous les cinq ans environ, le mouvement est démonté, nettoyé, huilé et réglé. Les joints sont changés et l’étanchéité contrôlée.</p>
      <h2>La garantie</h2>
      <p>Votre montre est couverte deux ans contre tout défaut de conformité. L’usure du cuir, les chocs et les ouvertures par un tiers ne sont pas couverts.</p>
    </Page>
  );
}
