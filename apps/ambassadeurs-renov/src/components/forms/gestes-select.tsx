import type { Context } from "@open-dpe-logement/client";
import { CheckIcon, InfoIcon, PlusIcon } from "lucide-react";
import { gestes } from "@/models/geste";
import { IconGeste } from "@/components/icons/geste";
import { FichePanel } from "@/components/fiche/fiche-panel";
import { Button } from "@/components/ui/button";
import { FICHES_GESTES } from "@/content/gestes/fiches";
import { cn } from "@/lib/utils";

interface Props {
  value: readonly string[];
  onChange: (gestes: string[]) => void;
  disabled?: boolean;
  /** Contexte de la situation initiale, pour le bloc « Dans ce logement » des fiches. */
  engine?: Context;
}

/**
 * Sélection des gestes du catalogue (composant contrôlé).
 *
 * Chaque geste est une ligne compacte : la zone principale (icône, titre,
 * caractéristiques, indicateur) est entièrement cliquable pour cocher ; un
 * bouton distinct ouvre sa fiche pédagogique.
 */
export function GestesSelect({ value, onChange, disabled, engine }: Props) {
  function toggle(id: string) {
    onChange(value.includes(id) ? value.filter((g) => g !== id) : [...value, id]);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
      {gestes.map((geste) => {
        const selected = value.includes(geste.id);
        const fiche = FICHES_GESTES[geste.id];

        return (
          <div
            key={geste.id}
            className={cn(
              "flex items-stretch rounded-xl border bg-white transition-colors",
              selected && "border-primary bg-primary/5",
            )}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => toggle(geste.id)}
              className={cn(
                "flex grow min-w-0 items-center gap-3 rounded-l-xl p-3 text-left min-h-16",
                "outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
                !selected && "hover:bg-muted",
                !fiche && "rounded-r-xl",
              )}
            >
              <IconGeste geste={geste.id} className="size-10 shrink-0" />

              <span className="flex flex-col grow min-w-0">
                <span className="font-medium leading-tight">{geste.titre}</span>
                {/* Caractéristiques sur une ligne : « Epaisseur ≃ 25 cm · R = 5.5 m².K/W » */}
                <span className="text-xs text-muted-foreground">
                  {geste.description.trim().split("\n").join(" · ")}
                </span>
              </span>

              <span
                aria-hidden
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border",
                  selected ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                {selected ? <CheckIcon className="size-4" /> : <PlusIcon className="size-4" />}
              </span>
            </button>

            {fiche && (
              <div className="flex items-center border-l px-1">
                <FichePanel
                  fiche={fiche}
                  engine={engine}
                  trigger={
                    <Button type="button" variant="ghost" size="icon" aria-label={`Comprendre : ${fiche.titre}`}>
                      <InfoIcon />
                    </Button>
                  }
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
