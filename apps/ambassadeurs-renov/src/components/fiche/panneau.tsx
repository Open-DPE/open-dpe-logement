import type { ReactNode } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";

interface Props {
  /** Sur-titre en couleur d'accent (ex. « Fiche mémo », « Aide »). */
  sousTitre: string;
  titre: string;
  trigger: ReactNode;
  children: ReactNode;
}

// Sous-titre en couleur d'accent (orange, complémentaire du bleu primaire)
const SOUS_TITRE_CLASS = "text-xs font-bold uppercase tracking-wider text-orange-700";
const TITRE_CLASS = "text-lg font-extrabold text-primary";

/**
 * Panneau de contenu au design des fiches : glissant depuis le bas sur
 * smartphone (fermeture par glissement), boîte de dialogue sur ordinateur.
 * Seul le contenu défile.
 */
export function Panneau({ sousTitre, titre, trigger, children }: Props) {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (isDesktop) {
    return (
      <Dialog>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogDescription className={SOUS_TITRE_CLASS}>{sousTitre}</DialogDescription>
            <DialogTitle className={TITRE_CLASS}>{titre}</DialogTitle>
          </DialogHeader>
          {children}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[92vh]">
        <DrawerHeader className="text-left!">
          <DrawerDescription className={SOUS_TITRE_CLASS}>{sousTitre}</DrawerDescription>
          <DrawerTitle className={TITRE_CLASS}>{titre}</DrawerTitle>
        </DrawerHeader>
        {/* Seul le contenu défile : la poignée et le titre restent visibles */}
        <div className="overflow-y-auto px-4 pb-8">{children}</div>
      </DrawerContent>
    </Drawer>
  );
}
