import type { ReactNode } from "react";
import { NavLink, useNavigate, useNavigation } from "react-router";
import Logo from "@svg/ambassadeur-renov.svg";
import LogoWhite from "@svg/ambassadeur-renov-white.svg";
import { Button } from "../ui/button";
import { Toaster } from "../ui/sonner"
import { ScrollToTop } from "../ui/scroll-to-top";
import { Spinner } from "../ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  CircleQuestionMarkIcon,
  DownloadIcon,
  HousePlusIcon,
  MoveLeftIcon,
  ShieldUserIcon,
  ToolboxIcon
} from "lucide-react"

interface Props {
  children: ReactNode;
  prev?: boolean;
}

export function Layout({ children, prev }: Props) {
  const navigate = useNavigate();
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
            <Dialog>
              <DialogTrigger aria-label="Comment ça marche ?">
                <CircleQuestionMarkIcon size={20} />
              </DialogTrigger>

              <DialogContent>
                <DialogHeader className="text-center">
                  <DialogTitle>
                    <img src={Logo} alt="Logo Ambassadeur Rénov'" className="w-[160px] md:w-[180px] m-auto" />
                  </DialogTitle>
                  <DialogDescription>
                    Comment ça marche ?
                  </DialogDescription>
                </DialogHeader>
                <p>
                  Cette application vous permet d'évaluer l'impact énergétique et carbone d'un plan de
                  rénovation pour un logement. Vous partez du DPE existant du logement, composez des scénarios
                  de travaux et comparez leurs résultats à la situation initiale.
                  <br /><br />
                  Les résultats sont basés sur la méthode de calcul officielle, vous permettant de comprendre
                  l'impact de vos choix de rénovation sur la performance énergétique et l'empreinte carbone
                  d'un logement.
                </p>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger aria-label="Protection de vos données">
                <ShieldUserIcon size={20} />
              </DialogTrigger>

              <DialogContent>
                <DialogHeader className="text-center">
                  <DialogTitle>Protection de vos données personnelles</DialogTitle>
                </DialogHeader>

                <p>Ce site ne demande aucun compte et n'utilise aucun cookie de suivi. Vos simulations sont enregistrées uniquement dans votre navigateur.</p>
                <p>Pour retrouver un DPE, l'adresse saisie est envoyée aux services publics de l'IGN (Géoplateforme) et de l'ADEME. Le numéro du DPE choisi est transmis à l'ADEME par le serveur de l'application, hébergé par Vercel.</p>
                <p>
                  <NavLink to="/mentions-legales" className="text-primary underline underline-offset-4">
                    Mentions légales et données personnelles
                  </NavLink>
                </p>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {loading && (
        <div className="fixed top-[56px] md:top-[68px] left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm shadow-md">
          <Spinner /> Chargement...
        </div>
      )}

      <main className="max-w-[768px] m-auto py-8 px-4 min-h-screen">
        {children}
      </main>

      {/* Hauteur fixe (`--navbar-height`) : les barres d'action collantes se placent au-dessus */}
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

      <ScrollToTop />
      <Toaster />
    </>
  );
}
