import { Terme } from "@/components/fiche/terme";
import { SchemaEtiquettes } from "@/components/fiche/schemas/schema-etiquettes";
import { ContextePerformanceGlobale } from "./performance-globale.contexte";
import type { Fiche } from "./types";

export const performanceGlobale: Fiche = {
  titre: "Performance globale",
  essentiel: (
    <>
      <p>
        Le DPE classe un logement de <b>A</b> (très performant) à <b>G</b> (très énergivore) avec deux
        étiquettes. L'<Terme id="etiquette-climat">étiquette climat</Terme> mesure les émissions de{" "}
        <Terme id="ges">gaz à effet de serre</Terme>. L'<Terme id="etiquette-energie">étiquette énergie</Terme>,
        celle du DPE, tient compte à la fois de la consommation en <Terme id="ep">énergie primaire</Terme> par
        m² et par an et de ces émissions.
      </p>
      <p>
        Les calculs reposent sur un climat et une occupation <b>conventionnels</b> : on peut ainsi comparer
        deux logements, ou un même logement <b>avant et après travaux</b>.
      </p>
    </>
  ),
  schema: {
    Composant: SchemaEtiquettes,
    legende: [
      <>
        <b>Étiquette énergie</b> : énergie primaire consommée, en kWh par m² et par an.
      </>,
      <>
        <b>Étiquette climat</b> : émissions de gaz à effet de serre, en kgCO₂ par m² et par an.
      </>,
      <>
        <b>Classe du DPE</b> : la plus mauvaise des deux. Ici, D en énergie et E en climat donnent un DPE
        classé E.
      </>,
    ],
  },
  contexte: ContextePerformanceGlobale,
  aRetenir: {
    titre: "La règle à retenir",
    contenu: (
      <p>
        Le double seuil : depuis 2021, la classe du DPE est la <b>plus mauvaise</b> des deux classes, énergie
        et climat. Un logement peu consommateur mais chauffé au fioul peut ainsi être déclassé par ses
        émissions.
      </p>
    ),
  },
  chantier: (
    <>
      <p>
        Pour convaincre un client, comparez l'étiquette <b>avant et après travaux</b> : c'est le rôle des
        scénarios de cette application.
      </p>
      <p>
        Depuis 2025, un logement classé <b>G</b> ne peut plus être mis en location. Ce sera le cas des
        logements classés F en 2028 et E en 2034.
      </p>
    </>
  ),
  sources: [
    "M0.1.1 — Les principaux enjeux énergétiques",
    "M0.1.2 — Présenter les principaux enjeux énergétiques",
    "M0.2.1 — Les conséquences de l'utilisation des énergies fossiles",
  ],
};
