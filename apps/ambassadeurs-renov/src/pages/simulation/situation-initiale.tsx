import { Consommations, Deperditions, Enveloppe, Equipements, Parois, Performance } from "@/components/features/dpe";
import { useSimulation } from "@/hooks/use-simulation";
import { calcule } from "@/services/simulation";

/** Données du DPE initial. */
export function SituationInitiale() {
  const { diagnostic } = useSimulation();
  const engine = calcule(diagnostic);

  return (
    <>
      <Performance engine={engine} />
      <Consommations engine={engine} />
      <Enveloppe engine={engine} />
      <Deperditions engine={engine} />
      <Parois engine={engine} />
      <Equipements engine={engine} />
    </>
  );
}
