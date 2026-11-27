import { PlusIcon } from "lucide-react";
import { NavLink, useNavigate } from "react-router";
import { Layout } from "@/components/layout/layout";
import { RechercheDpeForm } from "@/components/forms";
import { SimulationsList } from "@/components/features/simulation/simulations-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useUser } from "@/hooks/use-user";
import Action21Logo from "@svg/action21.svg";
import BTPCFAOccitanieLogo from "@svg/btp-cfa-occitanie.svg";
import CCCABTPLogo from "@svg/ccca-btp.svg";
import FresqueRenovationLogo from "@/assets/img/fresque-de-la-renovation.png";

export function Home() {
  const { simulations } = useUser();
  const navigate = useNavigate();

  return (
    <Layout>
      <header className="mb-8 text-center">
        <h1 className="text-lg font-medium">Devenez Ambassadeur de la rénovation énergétique</h1>
        <p>Partez du DPE d'un logement, simulez des travaux et mesurez leur effet sur l'étiquette, les consommations et les émissions de CO₂.</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Les résultats sont des estimations : ils ne remplacent pas un DPE établi par un diagnostiqueur certifié.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        {simulations.length > 0 ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-medium">Mes simulations</h2>
              <Button size="sm" asChild>
                <NavLink to="/simulations" viewTransition>
                  <PlusIcon /> Nouvelle simulation
                </NavLink>
              </Button>
            </div>
            <SimulationsList simulations={simulations} />
          </>
        ) : (
          <Card className="overflow-visible">
            <CardHeader>
              <CardTitle>Rechercher un Diagnostic de Performance Énergétique (DPE) existant</CardTitle>
              <CardDescription>Renseignez votre adresse et sélectionnez un DPE dans la liste.</CardDescription>
            </CardHeader>
            <CardContent>
              <RechercheDpeForm
                onSuccess={(identifiant) => navigate(`/simulations/${identifiant}`, { viewTransition: true })}
              />
            </CardContent>
          </Card>
        )}
      </section>

      <footer className="mt-12 text-center">
        <div className="px-6 py-6 flex flex-wrap gap-8 items-center justify-center">
          <a href="https://action21.fr/" target="_blank" rel="noopener noreferrer">
            <img src={Action21Logo} alt="Action 21" className="w-[120px]" />
          </a>
          <a href="https://www.btpcfa-occitanie.com/" target="_blank" rel="noopener noreferrer">
            <img src={BTPCFAOccitanieLogo} alt="BTP CFA Occitanie" className="w-[120px]" />
          </a>
          <a href="https://www.ccca-btp.fr/" target="_blank" rel="noopener noreferrer">
            <img src={CCCABTPLogo} alt="CCCA BTP" className="w-[120px]" />
          </a>
          <img src={FresqueRenovationLogo} alt="Fresque de la Rénovation" className="w-[160px]" />
        </div>
        <NavLink to="/mentions-legales" className="text-xs text-muted-foreground underline underline-offset-4" viewTransition>
          Mentions légales
        </NavLink>
      </footer>
    </Layout>
  );
}
