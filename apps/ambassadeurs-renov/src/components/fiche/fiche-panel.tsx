import type { Context } from "@open-dpe-logement/client";
import type { ReactNode } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import type { Fiche } from "@/content/fiches";
import { FicheView } from "./fiche-view";

interface Props {
  fiche: Fiche;
  engine?: Context;
  trigger: ReactNode;
}

const SOUS_TITRE = "Fiche mémo";

// Sous-titre en couleur d'accent (orange, complémentaire du bleu primaire)
const SOUS_TITRE_CLASS = "text-xs font-bold uppercase tracking-wider text-orange-700";
const TITRE_CLASS = "text-lg font-extrabold text-primary";

/**
 * Affiche une fiche : panneau glissant depuis le bas sur smartphone (fermeture
 * par glissement), boîte de dialogue sur ordinateur. Contenu défilant.
 */
export function FichePanel({ fiche, engine, trigger }: Props) {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (isDesktop) {
    return (
      <Dialog>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogDescription className={SOUS_TITRE_CLASS}>{SOUS_TITRE}</DialogDescription>
            <DialogTitle className={TITRE_CLASS}>{fiche.titre}</DialogTitle>
          </DialogHeader>
          <FicheView fiche={fiche} engine={engine} />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[92vh]">
        <DrawerHeader className="text-left!">
          <DrawerDescription className={SOUS_TITRE_CLASS}>{SOUS_TITRE}</DrawerDescription>
          <DrawerTitle className={TITRE_CLASS}>{fiche.titre}</DrawerTitle>
        </DrawerHeader>
        {/* Seul le contenu défile : la poignée et le titre restent visibles */}
        <div className="overflow-y-auto px-4 pb-8">
          <FicheView fiche={fiche} engine={engine} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
