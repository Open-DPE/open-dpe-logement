import { Trash2Icon } from "lucide-react";
import { NavLink } from "react-router";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { Button } from "@/components/ui/button";
import { type Simulation } from "@/models/simulation";
import { removeSimulation } from "@/models/user";
import { updateUser } from "@/stores/user";

interface Props {
  simulations: readonly Simulation[];
}

const scenarios = (n: number) => (n === 0 ? "aucun scénario" : `${n} scénario${n > 1 ? "s" : ""}`);

/**
 * Liste des simulations, au design des lignes de gestes : la zone principale
 * (icône, nom, numéro, chevron) est un lien vers la simulation ; un bouton
 * distinct, séparé par un filet, supprime la simulation.
 */
export function SimulationsList({ simulations }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
      {simulations.map((simulation) => (
        <div key={simulation.identifiant} className="flex items-stretch rounded-xl border bg-white transition-colors">
          <NavLink
            to={`/simulations/${simulation.identifiant}`}
            className="flex grow min-w-0 items-center gap-3 rounded-l-xl p-3 text-left min-h-16 hover:bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex flex-col grow min-w-0">
              <span className="text-sm font-medium leading-tight">{simulation.nom}</span>
              <span className="text-xs text-muted-foreground">
                DPE n° {simulation.identifiant} · {scenarios(simulation.scenarios.length)}
              </span>
            </span>
          </NavLink>

          <div className="flex items-center border-l px-1">
            <ConfirmDialog
              trigger={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  aria-label={`Supprimer la simulation ${simulation.nom}`}
                >
                  <Trash2Icon />
                </Button>
              }
              title="Supprimer la simulation ?"
              description={`La simulation « ${simulation.nom} » et ses scénarios seront supprimés.`}
              confirmLabel="Supprimer"
              onConfirm={() => {
                updateUser((user) => removeSimulation(user, simulation.identifiant));
                toast.success("Simulation supprimée.");
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
