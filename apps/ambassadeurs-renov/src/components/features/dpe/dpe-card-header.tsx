import type { Context } from "@open-dpe-logement/client";
import { Content } from "@/components/content";
import { CardAction, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  title: string;
  /** Contenu d'aide (`content/<slug>.md`) ouvert par le bouton d'information. */
  slug: string;
  /** Contexte de calcul de la carte, transmis à sa fiche pédagogique. */
  engine?: Context;
}

/**
 * En-tête commun des cartes du DPE : titre et bouton d'information sur une
 * même ligne, centrés verticalement, séparés du contenu par un filet.
 */
export function DpeCardHeader({ title, slug, engine }: Props) {
  return (
    <CardHeader className="items-center border-b">
      <CardTitle className="self-center text-lg font-extrabold text-primary">
        {title}
      </CardTitle>
      <CardAction className="row-span-1 self-center -my-2 -mr-2">
        <Content slug={slug} engine={engine} />
      </CardAction>
    </CardHeader>
  );
}
