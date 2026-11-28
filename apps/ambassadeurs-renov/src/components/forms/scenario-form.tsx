import type { Context } from "@open-dpe-logement/client";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { GestesSelect } from "./gestes-select";

interface Props {
  /** Nom proposé. Absent : le nom n'est pas saisi (modification des gestes). */
  defaultNom?: string;
  defaultGestes?: readonly string[];
  submitLabel: string;
  onSubmit: (values: { nom: string; gestes: string[] }) => void;
  /** Quitte le formulaire sans enregistrer. */
  onCancel: () => void;
  /** Contexte de la situation initiale, transmis aux fiches des gestes. */
  engine?: Context;
}

/** Création d'un scénario, ou modification de ses gestes. */
export function ScenarioForm({ defaultNom, defaultGestes = [], submitLabel, onSubmit, onCancel, engine }: Props) {
  const [nom, setNom] = useState(defaultNom ?? "");
  const [gestes, setGestes] = useState<string[]>([...defaultGestes]);
  const [nomError, setNomError] = useState<string>();
  const [gestesError, setGestesError] = useState<string>();

  const withNom = defaultNom !== undefined;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = nom.trim();
    const nomInvalide = withNom && !trimmed;
    const gestesInvalides = gestes.length === 0;

    setNomError(nomInvalide ? "Le nom est obligatoire." : undefined);
    setGestesError(gestesInvalides ? "Sélectionnez au moins un geste." : undefined);
    if (nomInvalide || gestesInvalides) return;

    onSubmit({ nom: trimmed, gestes });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {withNom && (
        <Field>
          <FieldLabel htmlFor="scenario-nom">Nom du scénario</FieldLabel>
          <Input
            id="scenario-nom"
            className="bg-white max-md:h-11 max-md:text-base"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
          />
          {nomError && <FieldError>{nomError}</FieldError>}
        </Field>
      )}

      <GestesSelect
        engine={engine}
        value={gestes}
        onChange={(value) => {
          setGestes(value);
          setGestesError(undefined);
        }}
      />

      {/* Actions toujours visibles, collées en bas de l'écran (au-dessus de la
          navigation si elle est affichée), sur toute la largeur de la carte */}
      <div className="sticky bottom-(--navbar-height) z-10 -mx-6 -mb-6 rounded-b-xl px-6 py-3 bg-card/95 backdrop-blur border-t">
        {gestesError && <FieldError className="mb-2">{gestesError}</FieldError>}
        <div className="flex items-center gap-2">
          <span className="grow text-sm text-muted-foreground">
            {gestes.length === 0
              ? "Aucun geste"
              : `${gestes.length} geste${gestes.length > 1 ? "s" : ""}`}
          </span>
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </div>
    </form>
  );
}
