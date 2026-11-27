import { type FormEvent, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface Props {
  trigger: ReactNode;
  title: string;
  nom: string;
  onSubmit: (nom: string) => void;
}

/** Saisie d'un nouveau nom. */
export function RenameDialog({ trigger, title, nom, onSubmit }: Props) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(nom);
  const [error, setError] = useState<string>();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    // Réinitialisé à chaque ouverture : le nom a pu changer entre-temps
    if (next) {
      setValue(nom);
      setError(undefined);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError("Le nom est obligatoire.");
      return;
    }
    onSubmit(trimmed);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="rename-nom">Nom</FieldLabel>
            <Input
              id="rename-nom"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoFocus
            />
            {error && <FieldError>{error}</FieldError>}
          </Field>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Annuler</Button>
            </DialogClose>
            <Button type="submit">Renommer</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
