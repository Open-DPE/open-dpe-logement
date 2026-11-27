import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

interface Props {
  /** Unité des valeurs absolues (ex. `kWh`, `W/K`). */
  unite: string;
  /** Vrai : affichage en pourcentage. */
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

/**
 * Bascule entre valeurs absolues et pourcentages. L'unité n'est pas affichée
 * (légende de la carte) : elle sert au nom accessible de l'interrupteur.
 * Le libellé « % » est cliquable et mis en évidence quand il est actif.
 */
export function UniteSwitch({ unite, checked, onCheckedChange }: Props) {
  const libelle = (actif: boolean) =>
    cn("cursor-pointer select-none text-sm", actif ? "font-semibold" : "text-muted-foreground");

  return (
    <div className="flex items-center justify-end gap-2 my-4">
      <Switch
        aria-label={`Afficher en pourcentage plutôt qu'en ${unite}`}
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
      <span className={libelle(checked)} onClick={() => onCheckedChange(true)}>
        %
      </span>
    </div>
  );
}
