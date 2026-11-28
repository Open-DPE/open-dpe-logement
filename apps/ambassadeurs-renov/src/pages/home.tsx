import { PlusIcon } from "lucide-react";
import { NavLink, useNavigate } from "react-router";
import { Layout } from "@/components/layout/layout";
import { Partenaires } from "@/components/layout/partenaires";
import { RechercheDpeForm } from "@/components/forms";
import { SimulationsList } from "@/components/features/simulation/simulations-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useUser } from "@/hooks/use-user";

export function Home() {
  const { simulations } = useUser();
  const navigate = useNavigate();

  return (
    <Layout>
      <header className="mb-8 text-center">
        <h1 className="text-lg font-medium">Devenez Ambassadeur de la rénovation énergétique</h1>
        <p>Analysez le DPE d'un logement, simulez des travaux et mesurez leur effet sur l'étiquette, les consommations et les émissions de CO₂.</p>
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
                <NavLink to="/simulations">
                  <PlusIcon /> Nouvelle simulation
                </NavLink>
              </Button>
            </div>
            <SimulationsList simulations={simulations} />
          </>
        ) : (
          <Card className="overflow-visible">
            <CardHeader>
              <CardTitle>Rechercher un diagnostic existant</CardTitle>
              <CardDescription>Renseignez une adresse et sélectionnez un DPE dans la liste.</CardDescription>
            </CardHeader>
            <CardContent>
              <RechercheDpeForm
                onSuccess={(identifiant) => navigate(`/simulations/${identifiant}`)}
              />
            </CardContent>
          </Card>
        )}
      </section>

      <footer className="mt-12 text-center">
        <Partenaires />
        <NavLink to="/mentions-legales" className="text-xs text-muted-foreground underline underline-offset-4">
          Mentions légales
        </NavLink>
      </footer>
    </Layout>
  );
}
