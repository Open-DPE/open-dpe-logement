import { ValidationError } from "@open-dpe-logement/client";
import { PencilIcon, SlidersHorizontalIcon, Trash2Icon } from "lucide-react";
import { useMemo } from "react";
import { NavLink, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { RenameDialog } from "@/components/dialogs/rename-dialog";
import { Comparaison, Consommations, Deperditions, Enveloppe, Equipements, Parois } from "@/components/features/dpe";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSimulation } from "@/hooks/use-simulation";
import { gestes as catalogue } from "@/models/geste";
import { findScenario, removeScenario, renameScenario } from "@/models/simulation";
import { updateSimulation } from "@/models/user";
import { calcule } from "@/services/simulation";
import { updateUser } from "@/stores/user";

const titreGeste = (id: string) => catalogue.find((g) => g.id === id)?.titre ?? id;

/** Données du DPE projeté d'un scénario de travaux. */
export function ScenarioPage() {
  const { scenario: id = "" } = useParams();
  const { simulation, diagnostic } = useSimulation();
  const navigate = useNavigate();
  const scenario = simulation ? findScenario(simulation, id) : undefined;

  // Contextes mis en cache par `calcule` : recalcul seulement si les gestes changent
  const calcul = useMemo(() => {
    if (!scenario) return null;
    try {
      return { avant: calcule(diagnostic), apres: calcule(diagnostic, scenario.gestes) };
    } catch (error) {
      if (error instanceof ValidationError) {
        console.error("Scénario non valide", error.issues);
        return { error };
      }
      throw error;
    }
  }, [diagnostic, scenario]);

  if (!simulation || !scenario || !calcul) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Scénario introuvable</AlertTitle>
        <AlertDescription>Ce scénario n'existe pas ou a été supprimé.</AlertDescription>
      </Alert>
    );
  }

  const { identifiant } = simulation;

  return (
    <>
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-medium">{scenario.nom}</h2>
          <div className="flex gap-2">
            <RenameDialog
              trigger={
                <Button variant="outline" size="icon-sm" aria-label="Renommer le scénario" title="Renommer">
                  <PencilIcon />
                </Button>
              }
              title="Renommer le scénario"
              nom={scenario.nom}
              onSubmit={(nom) => {
                updateUser((user) =>
                  updateSimulation(user, identifiant, (s) => renameScenario(s, scenario.id, nom)),
                );
                toast.success("Scénario renommé.");
              }}
            />
            <Button variant="outline" size="icon-sm" asChild>
              <NavLink to="gestes" aria-label="Modifier les gestes du scénario" title="Gestes" viewTransition>
                <SlidersHorizontalIcon />
              </NavLink>
            </Button>
            <ConfirmDialog
              trigger={
                <Button variant="outline" size="icon-sm" aria-label="Supprimer le scénario" title="Supprimer">
                  <Trash2Icon />
                </Button>
              }
              title="Supprimer le scénario ?"
              description={`Le scénario « ${scenario.nom} » sera supprimé.`}
              confirmLabel="Supprimer"
              onConfirm={() => {
                navigate(`/simulations/${identifiant}`, { replace: true });
                updateUser((user) =>
                  updateSimulation(user, identifiant, (s) => removeScenario(s, scenario.id)),
                );
                toast.success("Scénario supprimé.");
              }}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {scenario.gestes.map((geste) => (
            <Badge key={geste} variant="secondary">{titreGeste(geste)}</Badge>
          ))}
        </div>
      </header>

      {"error" in calcul ? (
        <Alert variant="destructive">
          <AlertTitle>Scénario incompatible</AlertTitle>
          <AlertDescription>
            Les gestes de ce scénario ne peuvent pas être appliqués à ce logement. Modifiez les gestes du scénario.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <Comparaison avant={calcul.avant} apres={calcul.apres} />
          <Consommations engine={calcul.apres} />
          <Enveloppe engine={calcul.apres} />
          <Deperditions engine={calcul.apres} />
          <Parois engine={calcul.apres} />
          <Equipements engine={calcul.apres} />
        </>
      )}
    </>
  );
}
