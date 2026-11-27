import { Share2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { type Simulation, encodeSimulation } from "@/models/simulation";

interface Props {
  simulation: Simulation;
}

/**
 * Partage d'une simulation par URL. Les données sont placées dans le fragment
 * (`#...`), qui n'est jamais transmis au serveur.
 */
export function PartagerButton({ simulation }: Props) {
  async function handleClick() {
    const url = `${window.location.origin}/simulations/import#${encodeSimulation(simulation)}`;

    // Web Share API (mobile), à défaut copie dans le presse-papier
    if (navigator.share) {
      try {
        await navigator.share({ title: simulation.nom, url });
        return;
      } catch (error) {
        // Partage annulé par l'utilisateur : rien à faire
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Lien de partage copié.", {
        description: "Le numéro du DPE permet de retrouver l'adresse du logement.",
      });
    } catch {
      toast.error("Impossible de copier le lien de partage.");
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleClick}>
      <Share2Icon /> Partager
    </Button>
  );
}
