import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ScenarioForm } from "@/components/forms";
import { useSimulation } from "@/hooks/use-simulation";
import { calcule } from "@/services/simulation";
import { addScenario, createScenario, nomDisponible } from "@/models/simulation";
import { updateSimulation } from "@/models/user";
import { updateUser } from "@/stores/user";

/** Formulaire de création d'un scénario de travaux. */
export function NouveauScenario() {
  const { simulation, diagnostic } = useSimulation();
  const navigate = useNavigate();

  if (!simulation) return null;
  const { identifiant } = simulation;

  return (
    <>
      <header>
        <h2 className="font-medium">Nouveau scénario</h2>
        <p className="text-sm">Sélectionnez les travaux à simuler sur ce logement.</p>
      </header>

      <ScenarioForm
        engine={calcule(diagnostic)}
        // `key` : nom proposé recalculé après chaque création
        key={simulation.scenarios.length}
        defaultNom={nomDisponible(simulation, `Scénario ${simulation.scenarios.length + 1}`)}
        submitLabel="Créer"
        onCancel={() => navigate(`/simulations/${identifiant}`, { viewTransition: true })}
        onSubmit={({ nom, gestes }) => {
          const scenario = createScenario(nom, gestes);
          updateUser((user) => updateSimulation(user, identifiant, (s) => addScenario(s, scenario)));
          toast.success("Scénario créé.");
          navigate(`/simulations/${identifiant}/scenarios/${scenario.id}`, { viewTransition: true });
        }}
      />
    </>
  );
}
