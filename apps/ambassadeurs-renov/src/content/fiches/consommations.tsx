import { Terme } from "@/components/fiche/terme";
import { SchemaEnergies } from "@/components/fiche/schemas/schema-energies";
import { ContexteConsommations } from "./consommations.contexte";
import type { Fiche } from "./types";

export const consommations: Fiche = {
  titre: "Consommations",
  essentiel: (
    <>
      <p>
        Le DPE calcule la consommation du logement pour <Terme id="usages">5 usages</Terme> : chauffage, eau
        chaude sanitaire, refroidissement, éclairage et auxiliaires.
      </p>
      <p>
        L'<Terme id="ef">énergie finale</Terme> est celle livrée au compteur et facturée. L'
        <Terme id="ep">énergie primaire</Terme> compte aussi l'énergie perdue pour la produire et la
        transporter. Chaque énergie émet plus ou moins de <Terme id="ges">gaz à effet de serre</Terme> : le
        fioul et le gaz beaucoup, l'électricité et le bois peu.
      </p>
    </>
  ),
  schema: {
    Composant: SchemaEnergies,
    legende: [
      <>
        <b>Énergie primaire</b> : l'énergie prélevée dans la nature, avant les pertes de production et de
        transport.
      </>,
      <>
        <b>Énergie finale</b> : l'énergie livrée au logement, celle qu'on lit sur la facture.
      </>,
      <>
        <b>Les 5 usages</b> entre lesquels se répartit la consommation du logement.
      </>,
    ],
  },
  contexte: ContexteConsommations,
  aRetenir: {
    titre: "Les formules à retenir",
    contenu: (
      <>
        <p>
          <b>Énergie primaire = énergie finale × coefficient</b> : 1,9 pour l'électricité, 1 pour les autres
          énergies.
        </p>
        <p>
          <b>Émissions = énergie finale × contenu CO₂ de l'énergie</b> : environ 0,32 kgCO₂/kWh pour le fioul,
          0,23 pour le gaz, 0,03 pour le bois.
        </p>
      </>
    ),
  },
  chantier: (
    <p>
      Les consommations du DPE sont <b>conventionnelles</b> : climat moyen, chauffage à 19 °C, occupation type.
      Elles peuvent différer des factures du client, qui dépendent de ses habitudes et de la météo :
      expliquez-le avant de comparer.
    </p>
  ),
  sources: [
    "M0.1.2 — Présenter les principaux enjeux énergétiques",
    "M0.2.2 — Les conséquences de l'utilisation des énergies",
    "M1.4.17 — Comparer des solutions de production d'eau chaude sanitaire",
  ],
};
