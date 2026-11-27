import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { decodeSimulation } from "@/models/simulation";

interface Props {
  /** Appelé avec la simulation encodée, après contrôle de sa validité. */
  onSuccess: (code: string) => void;
}

/**
 * Extrait la simulation encodée d'un lien de partage
 * (`https://.../simulations/import#<code>`), ou du code seul.
 */
const extraitCode = (value: string): string => {
  const trimmed = value.trim();
  const index = trimmed.indexOf("#");
  return index === -1 ? trimmed : trimmed.slice(index + 1);
};

/** Saisie d'un lien de partage, ou de la simulation encodée qu'il contient. */
export function ImportSimulationForm({ onSuccess }: Props) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = extraitCode(value);

    if (!code) {
      setError("Collez le lien de partage d'une simulation.");
      return;
    }
    if (!decodeSimulation(code)) {
      setError("Ce lien est incomplet ou ne correspond pas à une simulation.");
      return;
    }
    onSuccess(code);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="import-lien">Lien de partage</FieldLabel>
        <Textarea
          id="import-lien"
          className="bg-white max-md:text-base min-h-24 break-all"
          placeholder="https://.../simulations/import#..."
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(undefined);
          }}
        />
        <FieldDescription>
          Collez le lien reçu.
        </FieldDescription>
        {error && <FieldError>{error}</FieldError>}
      </Field>

      <Button type="submit" className="w-full">
        Continuer
      </Button>
    </form>
  );
}
