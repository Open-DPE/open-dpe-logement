import { consommations } from "./consommations";
import { equipements } from "./equipements";
import { performanceEnveloppe } from "./performance-enveloppe";
import { performanceGlobale } from "./performance-globale";
import { performanceParois } from "./performance-parois";
import { repartitionDeperditions } from "./repartition-deperditions";
import type { Fiche } from "./types";

export type { Fiche } from "./types";

/**
 * Fiches pédagogiques par slug, celui du bouton d'information de chaque carte.
 * Une carte sans fiche affiche son contenu Markdown (`content/<slug>.md`).
 */
export const FICHES: Partial<Record<string, Fiche>> = {
  "performance-globale": performanceGlobale,
  consommations,
  "performance-enveloppe": performanceEnveloppe,
  "repartition-deperditions": repartitionDeperditions,
  "performance-parois": performanceParois,
  "performance-equipements": equipements,
};
