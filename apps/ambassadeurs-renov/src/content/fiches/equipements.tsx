import { Terme } from "@/components/fiche/terme";
import { SchemaRendement } from "@/components/fiche/schemas/schema-rendement";
import { ContexteEquipements } from "./equipements.contexte";
import type { Fiche } from "./types";

export const equipements: Fiche = {
  titre: "Équipements",
  essentiel: (
    <>
      <p>
        Les équipements transforment de l'énergie en <b>service</b> : chaleur, eau chaude, fraîcheur, air
        renouvelé. Un équipement efficace rend le même service en consommant moins.
      </p>
      <p>
        Une chaudière ou un poêle perd toujours une partie de l'énergie du combustible : on mesure son{" "}
        <Terme id="rendement">rendement</Terme>. Une pompe à chaleur puise des calories gratuites dans l'air ou
        le sol : elle fournit plus de chaleur qu'elle ne consomme d'électricité, c'est son{" "}
        <Terme id="cop">COP</Terme>. Pour un climatiseur, on parle d'<Terme id="eer">EER</Terme>.
      </p>
    </>
  ),
  schema: {
    Composant: SchemaRendement,
    legende: [
      <>
        <b>Chaudière</b> : sur 100 kWh de gaz, 90 kWh deviennent de la chaleur utile, 10 kWh sont perdus.
      </>,
      <>
        <b>Pompe à chaleur</b> : 1 kWh d'électricité et 2 kWh puisés dans l'air extérieur donnent 3 kWh de
        chaleur.
      </>,
    ],
  },
  contexte: ContexteEquipements,
  aRetenir: {
    titre: "La formule à retenir",
    contenu: (
      <p>
        <b>Efficacité = service rendu / énergie consommée.</b> C'est le sens du rendement, du COP, du SCOP et de
        l'EER : plus la valeur est élevée, moins l'équipement consomme pour le même confort.
      </p>
    ),
  },
  chantier: (
    <>
      <p>
        Dimensionnez le chauffage <b>après</b> les travaux d'isolation : sinon il sera trop puissant, plus
        cher, et fonctionnera moins bien.
      </p>
      <p>
        Un équipement solaire a besoin d'un <b>appoint</b> pour les périodes sans soleil, et une pompe à
        chaleur perd en efficacité quand il fait très froid.
      </p>
    </>
  ),
  sources: [
    "M0.1.3 — Associer la performance énergétique aux principes passifs et actifs",
    "M1.4.17 — Comparer des solutions de production d'eau chaude sanitaire",
    "M1.4.18 — Comparer des solutions de production de chaleur solaire",
  ],
};
