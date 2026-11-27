import { PlusIcon, Trash2Icon } from "lucide-react";
import { Navigate, NavLink, Outlet, isRouteErrorResponse, useNavigate, useRouteError } from "react-router";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { PartagerButton } from "@/components/features/simulation/partager-button";
import { Layout } from "@/components/layout/layout";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { useSimulation } from "@/hooks/use-simulation";
import { cn } from "@/lib/utils";
import { removeSimulation } from "@/models/user";
import { DiagnosticError } from "@/services/fetch-diagnostic";
import { updateUser } from "@/stores/user";

const onglet = ({ isActive }: { isActive: boolean }) =>
  cn(buttonVariants({ variant: isActive ? "default" : "outline", size: "sm" }), "shrink-0");

/** Simulation : situation initiale et scénarios de travaux (onglets). */
export function Simulation() {
  const { simulation } = useSimulation();
  const navigate = useNavigate();

  // Simulation supprimée (action, autre onglet)
  if (!simulation) return <Navigate to="/" replace />;

  return (
    <Layout prev>
      <header className="mb-6 text-center">
        <h1 className="text-lg font-medium">{simulation.nom}</h1>
        <p className="text-sm text-muted-foreground">DPE n° {simulation.identifiant}</p>
        <div className="flex justify-center gap-2 mt-4">
          <PartagerButton simulation={simulation} />
          <ConfirmDialog
            trigger={
              <Button variant="outline" size="sm">
                <Trash2Icon /> Supprimer
              </Button>
            }
            title="Supprimer la simulation ?"
            description={`La simulation « ${simulation.nom} » et ses scénarios seront supprimés.`}
            confirmLabel="Supprimer"
            onConfirm={() => {
              navigate("/", { replace: true });
              updateUser((user) => removeSimulation(user, simulation.identifiant));
              toast.success("Simulation supprimée.");
            }}
          />
        </div>
      </header>

      {/* Onglets à gauche (défilants s'ils débordent), création d'un scénario à droite */}
      <div className="flex items-center justify-between gap-2">
        <ScrollArea className="min-w-0">
          <nav className="flex w-max items-center gap-2 pb-3">
            <NavLink to="." end className={onglet} viewTransition>
              Situation initiale
            </NavLink>
            {simulation.scenarios.map((scenario) => (
              <NavLink key={scenario.id} to={`scenarios/${scenario.id}`} className={onglet} viewTransition>
                {scenario.nom}
              </NavLink>
            ))}
          </nav>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
        <NavLink
          to="scenarios"
          end
          aria-label="Nouveau scénario"
          title="Nouveau scénario"
          className={({ isActive }) =>
            cn(buttonVariants({ variant: isActive ? "default" : "outline", size: "icon-sm" }), "shrink-0 mb-3")
          }
          viewTransition
        >
          <PlusIcon />
        </NavLink>
      </div>

      <div className="flex flex-col gap-4 mt-4">
        <Outlet />
      </div>
    </Layout>
  );
}

/** Chargement initial du diagnostic (accès direct à l'URL). */
export function SimulationFallback() {
  return (
    <Layout>
      <div className="flex items-center justify-center gap-2 py-12">
        <Spinner /> Chargement du DPE...
      </div>
    </Layout>
  );
}

/** Simulation introuvable ou DPE indisponible. */
export function SimulationError() {
  const error = useRouteError();
  const navigate = useNavigate();

  const introuvable = isRouteErrorResponse(error) && error.status === 404;
  const message = introuvable
    ? "Cette simulation n'existe pas ou a été supprimée."
    : error instanceof DiagnosticError
      ? error.message
      : "Une erreur est survenue lors du chargement de la simulation.";

  if (!introuvable && !(error instanceof DiagnosticError)) console.error(error);

  return (
    <Layout prev>
      <Alert variant="destructive">
        <AlertTitle>{introuvable ? "Simulation introuvable" : "Simulation indisponible"}</AlertTitle>
        <AlertDescription>
          <p>{message}</p>
          <div className="flex gap-2 mt-2">
            {!introuvable && (
              // Rechargement complet : le loader est relancé, le cache de session
              // ne conserve pas les échecs
              <Button size="sm" variant="outline" onClick={() => navigate(0)}>
                Réessayer
              </Button>
            )}
            <Button size="sm" variant="outline" asChild>
              <NavLink to="/">Retour à l'accueil</NavLink>
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    </Layout>
  );
}

/** Erreur de calcul d'une vue de la simulation (situation ou scénario). */
export function CalculError() {
  const error = useRouteError();
  console.error(error);

  return (
    <Alert variant="destructive">
      <AlertTitle>Calcul impossible</AlertTitle>
      <AlertDescription>
        Le moteur de calcul n'a pas pu évaluer cette situation.
      </AlertDescription>
    </Alert>
  );
}
