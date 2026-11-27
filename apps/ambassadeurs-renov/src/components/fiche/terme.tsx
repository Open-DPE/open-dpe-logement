import type { ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { GLOSSAIRE, type TermeId } from "@/content/glossaire";

interface Props {
  id: TermeId;
  /** Texte affiché ; à défaut, le terme du glossaire. */
  children?: ReactNode;
}

/**
 * Terme technique cliquable : sa définition s'affiche dans un popover
 * (utilisable au doigt, contrairement à une infobulle au survol).
 */
export function Terme({ id, children }: Props) {
  const { terme, definition } = GLOSSAIRE[id];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline font-semibold text-primary underline decoration-dotted underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
        >
          {children ?? terme}
        </button>
      </PopoverTrigger>
      {/* Marge de 12 px avec les bords de l'écran sur smartphone */}
      <PopoverContent side="top" collisionPadding={12} className="w-72 max-w-[calc(100vw-24px)] gap-1 p-3">
        <p className="font-semibold">{terme}</p>
        <p className="text-muted-foreground">{definition}</p>
      </PopoverContent>
    </Popover>
  );
}
