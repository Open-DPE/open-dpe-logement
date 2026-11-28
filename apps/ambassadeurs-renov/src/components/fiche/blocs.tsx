import type { ReactNode } from "react";

/** Mise en forme commune des contenus au design des fiches. */
export function Contenu({ children }: { children: ReactNode }) {
  return <article className="flex flex-col gap-6 text-sm leading-relaxed [&_p]:m-0">{children}</article>;
}

/** Section titrée : « L'essentiel », « Le schéma »… */
export function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{titre}</h3>
      {children}
    </section>
  );
}

/** Encadré coloré avec icône : « Dans ce logement », « À retenir », « Sur le chantier »… */
export function Encadre({
  titre,
  icone,
  className,
  children,
}: {
  titre: string;
  icone: ReactNode;
  className: string;
  children: ReactNode;
}) {
  return (
    <section className={`flex flex-col gap-2 rounded-xl border p-4 ${className}`}>
      <h3 className="flex items-center gap-2 font-semibold">
        {icone}
        {titre}
      </h3>
      <div className="flex flex-col gap-2">{children}</div>
    </section>
  );
}
