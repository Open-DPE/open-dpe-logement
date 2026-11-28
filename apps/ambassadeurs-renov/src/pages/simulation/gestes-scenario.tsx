import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { ScenarioForm } from "@/components/forms";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useSimulation } from "@/hooks/use-simulation";
import { calcule } from "@/services/simulation";
import { findScenario, setGestes } from "@/models/simulation";
import { updateSimulation } from "@/models/user";
import { updateUser } from "@/stores/user";

/** Modification des gestes d'un scénario. */
export function GestesScenario() {
  const { scenario: id = "" } = useParams();
  const { simulation, diagnostic } = useSimulation();
  const navigate = useNavigate();
  const scenario = simulation ? findScenario(simulation, id) : undefined;

  if (!simulation || !scenario) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Scénario introuvable</AlertTitle>
        <AlertDescription>Ce scénario n'existe pas ou a été supprimé.</AlertDescription>
      </Alert>
    );
  }
  const { identifiant } = simulation;
  const retour = `/simulations/${identifiant}/scenarios/${scenario.id}`;

  return (
    // overflow-visible : la barre d'actions du formulaire est collante
    <Card className="overflow-visible">
      <CardHeader>
        <CardTitle>{scenario.nom} : gestes</CardTitle>
        <CardDescription>Modifiez les travaux simulés dans ce scénario.</CardDescription>
      </CardHeader>
      <CardContent>
      <ScenarioForm
        engine={calcule(diagnostic)}
        key={scenario.id}
        defaultGestes={scenario.gestes}
        submitLabel="Enregistrer"
        onCancel={() => navigate(retour, { replace: true })}
        onSubmit={({ gestes }) => {
          updateUser((user) => updateSimulation(user, identifiant, (s) => setGestes(s, scenario.id, gestes)));
          toast.success("Gestes mis à jour.");
          navigate(retour, { replace: true });
        }}
      />
      </CardContent>
    </Card>
  );
}
