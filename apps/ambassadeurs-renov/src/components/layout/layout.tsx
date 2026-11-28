import type { ReactNode } from "react";
import { NavLink, useMatches, useNavigate, useNavigation } from "react-router";
import LogoWhite from "@svg/ambassadeur-renov-white.svg";
import { Button } from "../ui/button";
import { Toaster } from "../ui/sonner"
import { ScrollToTop } from "../ui/scroll-to-top";
import { Spinner } from "../ui/spinner";
import { Aide } from "./aide";
import { DonneesPersonnelles } from "./donnees-personnelles";
import {
  DownloadIcon,
  HousePlusIcon,
  MoveLeftIcon,
  ToolboxIcon
} from "lucide-react"

interface Props {
  children: ReactNode;
  prev?: boolean;
  /**
   * Pleine hauteur : la page ne défile pas, le contenu occupe la hauteur de
   * l'écran sous l'en-tête. Le défilement est laissé à un élément du contenu.
   */
  plein?: boolean;
}

export function Layout({ children, prev, plein }: Props) {
  const navigate = useNavigate();
  // Navigation masquée sur les écrans d'action (création, modification) :
  // routes marquées `handle: { navbar: false }`
  const navbar = !useMatches().some((m) => (m.handle as { navbar?: boolean } | undefined)?.navbar === false);
  // Navigation en attente d'un loader (récupération d'un DPE)
  const loading = useNavigation().state === "loading";

  // Retour : page précédente de l'application, à défaut l'accueil (arrivée
  // directe par un lien de partage)
  const retour = () => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate("/"));

  return (
    <>
      <header className="sticky w-full top-0 left-0 right-0 bg-primary z-10 h-[48px] md:h-[60px]">
        <div className="flex items-center justify-between h-full gap-4 p-2 md:p-4 max-w-[1024px] m-auto">
          {
            prev && (
              <Button variant="ghost" size="icon" className="text-white" onClick={retour} aria-label="Retour">
                <MoveLeftIcon size={20} />
              </Button>
            )
          }
          <NavLink to="/" viewTransition>
            <img src={LogoWhite} alt="Logo Ambassadeur Rénov'" className="w-[160px] md:w-[180px]" />
          </NavLink>

          <div className="flex items-center gap-4 text-white">
            <Aide />
            <DonneesPersonnelles />
          </div>
        </div>
      </header>

      {loading && (
        <div className="fixed top-[56px] md:top-[68px] left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm shadow-md">
          <Spinner /> Chargement...
        </div>
      )}

      {/* Sans navigation, les barres collantes descendent en bas de l'écran */}
      <main
        className={
          plein
            ? "max-w-[768px] m-auto pt-8 pb-4 px-4 flex flex-col h-[calc(100dvh-48px)] md:h-[calc(100dvh-60px)] overflow-hidden"
            : "max-w-[768px] m-auto py-8 px-4 min-h-screen"
        }
        style={navbar ? undefined : ({ "--navbar-height": "0px" } as React.CSSProperties)}
      >
        {children}
      </main>

      {/* Hauteur fixe (`--navbar-height`) : les barres d'action collantes se placent au-dessus */}
      {navbar && (
      <nav className="sticky navbar z-10 w-full h-(--navbar-height) bottom-0 left-0 right-0 md:w-auto bg-white shadow-2xl">
        {/* L'accueil est accessible par le logo de l'en-tête */}
        <div className="h-full grid grid-flow-col items-center justify-center gap-4 md:gap-8 px-2">
          <Button variant="ghost" className="h-auto py-2 min-w-16" asChild>
            <NavLink to="/simulations" end className="flex flex-col" viewTransition>
              <HousePlusIcon size={20} />
              <span className="font-medium text-xs">Simulation</span>
            </NavLink>
          </Button>
          <Button variant="ghost" className="h-auto py-2 min-w-16" asChild>
            <NavLink to="/simulations/import" className="flex flex-col" viewTransition>
              <DownloadIcon size={20} />
              <span className="font-medium text-xs">Importer</span>
            </NavLink>
          </Button>
          <Button variant="ghost" className="h-auto py-2 min-w-16" asChild>
            <NavLink to="/ressources" className="flex flex-col" viewTransition>
              <ToolboxIcon size={20} />
              <span className="font-medium text-xs">Ressources</span>
            </NavLink>
          </Button>
        </div>
      </nav >
      )}

      <ScrollToTop />
      <Toaster />
    </>
  );
}
