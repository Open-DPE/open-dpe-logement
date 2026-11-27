import { Terme } from "@/components/fiche/terme";
import { SchemaDeperditions } from "@/components/fiche/schemas/schema-deperditions";
import { ContexteDeperditions } from "./repartition-deperditions.contexte";
import type { Fiche } from "./types";

export const repartitionDeperditions: Fiche = {
  titre: "Répartition des déperditions",
  essentiel: (
    <>
      <p>
        En hiver, la chaleur s'échappe du logement vers l'extérieur : ce sont les{" "}
        <Terme id="deperditions">déperditions</Terme>. Elles passent par six postes : les <b>murs</b>, la{" "}
        <b>toiture</b>, les <b>planchers</b>, les <Terme id="menuiseries">menuiseries</Terme>, les{" "}
        <Terme id="pont-thermique">ponts thermiques</Terme> et le{" "}
        <Terme id="renouvellement-air">renouvellement d'air</Terme>.
      </p>
      <p>
        Chaque poste s'exprime en <Terme id="w-k">W/K</Terme> : la puissance perdue pour 1 °C d'écart entre
        l'intérieur et l'extérieur. Repérer les postes les plus importants permet de choisir les{" "}
        <b>travaux les plus efficaces</b>.
      </p>
    </>
  ),
  schema: {
    Composant: SchemaDeperditions,
    legende: [
      <>
        <b>Flux de chaleur</b> à travers une paroi : la chaleur va toujours du chaud vers le froid, donc de
        l'intérieur vers l'extérieur en hiver.
      </>,
      <>
        <b>Défaut d'<Terme id="etancheite-air">étanchéité à l'air</Terme></b> : l'air froid entre là où il ne
        devrait pas, ici autour de la fenêtre.
      </>,
      <>
        <b>Pont thermique</b> : l'isolant est interrompu à la jonction entre le mur et le plancher, la chaleur
        s'échappe par ce passage.
      </>,
    ],
  },
  contexte: ContexteDeperditions,
  aRetenir: {
    titre: "La règle d'or",
    contenu: (
      <p>
        Pas de rupture d'isolation : chaque interruption de l'isolant (jonction mur / plancher, tableau de
        fenêtre, fixation…) crée un pont thermique, source de pertes, de parois froides et de moisissures.
      </p>
    ),
  },
  chantier: (
    <>
      <p>
        Les fuites d'air se concentrent aux <b>jonctions entre menuiseries et parois</b> (41 %) et aux{" "}
        <b>traversées de gaines électriques</b> (38 %) : soignez ces points lors de la pose.
      </p>
      <p>
        Une <b>caméra thermique</b> repère ponts thermiques et défauts d'étanchéité, à condition d'avoir au
        moins 10 à 15 °C d'écart entre l'intérieur et l'extérieur.
      </p>
    </>
  ),
  sources: [
    "M1.1.3 — Repérer un pont thermique et un défaut d'étanchéité à l'air",
    "M1.2 — Analyser les fonctions des éléments d'isolation et d'étanchéité",
    "M1.4.10 — Repérer les systèmes de ventilation",
  ],
};
