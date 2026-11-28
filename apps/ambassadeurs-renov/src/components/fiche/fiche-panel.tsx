import type { Context } from "@open-dpe-logement/client";
import type { ReactNode } from "react";
import type { Fiche } from "@/content/fiches";
import { FicheView } from "./fiche-view";
import { Panneau } from "./panneau";

interface Props {
  fiche: Fiche;
  engine?: Context;
  trigger: ReactNode;
}

/** Affiche une fiche mémo dans le panneau commun. */
export function FichePanel({ fiche, engine, trigger }: Props) {
  return (
    <Panneau sousTitre="Fiche mémo" titre={fiche.titre} trigger={trigger}>
      <FicheView fiche={fiche} engine={engine} />
    </Panneau>
  );
}
