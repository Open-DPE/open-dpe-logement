import type { Context } from "@open-dpe-logement/client";
import { InfoIcon } from "lucide-react";
import { FichePanel } from "@/components/fiche/fiche-panel";
import { Button } from "@/components/ui/button";
import { FICHES } from "@/content/fiches";

interface Props {
  slug: string;
  /** Contexte de calcul du logement affiché, pour le bloc « Dans ce logement ». */
  engine?: Context;
}

/**
 * Bouton d'information d'une carte : ouvre sa fiche pédagogique
 * (`src/content/fiches`). Rien n'est affiché si le slug n'a pas de fiche.
 */
export function Content({ slug, engine }: Props) {
  const fiche = FICHES[slug];

  if (!fiche) {
    console.warn(`Content : aucune fiche pour « ${slug} »`);
    return null;
  }

  return (
    <FichePanel
      fiche={fiche}
      engine={engine}
      trigger={
        <Button variant="ghost" size="icon" aria-label={`Comprendre : ${fiche.titre}`}>
          <InfoIcon />
        </Button>
      }
    />
  );
}
