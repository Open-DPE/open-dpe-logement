import { ChevronRightIcon, Trash2Icon } from "lucide-react";
import { NavLink } from "react-router";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { type Simulation } from "@/models/simulation";
import { removeSimulation } from "@/models/user";
import { updateUser } from "@/stores/user";

interface Props {
  simulations: readonly Simulation[];
}

export function SimulationsList({ simulations }: Props) {
  return (
    <ItemGroup>
      {simulations.map((simulation) => (
        <Item key={simulation.identifiant} variant="outline" className="bg-white">
          <ItemContent>
            <ItemTitle>{simulation.nom}</ItemTitle>
            <ItemDescription>
              DPE n° {simulation.identifiant} ·{" "}
              {simulation.scenarios.length === 0
                ? "aucun scénario"
                : `${simulation.scenarios.length} scénario${simulation.scenarios.length > 1 ? "s" : ""}`}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <ConfirmDialog
              trigger={
                <Button variant="ghost" size="icon" aria-label="Supprimer la simulation">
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
            <Button variant="ghost" size="icon" asChild>
              <NavLink
                to={`/simulations/${simulation.identifiant}`}
                aria-label={`Ouvrir la simulation ${simulation.nom}`}
                viewTransition
              >
                <ChevronRightIcon />
              </NavLink>
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}
