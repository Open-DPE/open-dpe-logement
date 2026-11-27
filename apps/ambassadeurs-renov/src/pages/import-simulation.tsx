import { useMemo } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { Layout } from "@/components/layout/layout";
import { ImportSimulationForm } from "@/components/forms";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useUser } from "@/hooks/use-user";
import { gestes as catalogue } from "@/models/geste";
import { decodeSimulation } from "@/models/simulation";
import { findSimulation, importSimulation } from "@/models/user";
import { updateUser } from "@/stores/user";

const titreGeste = (id: string) => catalogue.find((g) => g.id === id)?.titre ?? id;

/**
 * Import d'une simulation partagée : les données sont lues dans le fragment
 * de l'URL (`/simulations/import#...`). L'import est confirmé par
 * l'utilisateur, le lien pouvant provenir d'un tiers.
 *
 * Sans fragment (accès depuis la navigation), un formulaire permet de coller
 * le lien de partage : il renvoie vers cette même page, fragment renseigné.
 */
export function ImportSimulation() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const user = useUser();

  const code = hash.replace(/^#/, "");
  const simulation = useMemo(() => decodeSimulation(code), [code]);
  const existante = simulation ? findSimulation(user, simulation.identifiant) : undefined;

  function handleImport() {
    if (!simulation) return;
    updateUser((current) => importSimulation(current, simulation));
    toast.success(existante ? "Scénarios ajoutés à la simulation existante." : "Simulation importée.");
    navigate(`/simulations/${simulation.identifiant}`, { replace: true, viewTransition: true });
  }

  return (
    <Layout prev>
      <header className="mb-8 text-center">
        <h1 className="font-medium text-lg">Importer une simulation</h1>
        <p>{code ? "Une simulation vous a été partagée." : "Récupérez une simulation à partir d'un lien partagé."}</p>
      </header>

      {!code ? (
        <Card>
          <CardContent>
            <ImportSimulationForm
              onSuccess={(value) => navigate(`/simulations/import#${value}`, { viewTransition: true })}
            />
          </CardContent>
        </Card>
      ) : simulation ? (
        <Card>
          <CardHeader>
            <CardTitle>{simulation.nom}</CardTitle>
            <CardDescription>DPE n° {simulation.identifiant}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {simulation.scenarios.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun scénario de travaux.</p>
            ) : (
              <ul className="list text-sm">
                {simulation.scenarios.map((scenario) => (
                  <li key={scenario.id}>
                    <b>{scenario.nom}</b> : {scenario.gestes.map(titreGeste).join(", ")}
                  </li>
                ))}
              </ul>
            )}
            {existante && (
              <Alert>
                <AlertTitle>Simulation existante</AlertTitle>
                <AlertDescription>
                  Vous avez déjà une simulation pour ce DPE : les scénarios importés y seront ajoutés.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={handleImport}>
              Importer
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <Alert variant="destructive">
          <AlertTitle>Lien de partage invalide</AlertTitle>
          <AlertDescription>
            <p>Ce lien est incomplet ou ne correspond pas à une simulation.</p>
            <Button variant="link" className="px-0" asChild>
              <NavLink to="/">Retour à l'accueil</NavLink>
            </Button>
          </AlertDescription>
        </Alert>
      )}
    </Layout>
  );
}
