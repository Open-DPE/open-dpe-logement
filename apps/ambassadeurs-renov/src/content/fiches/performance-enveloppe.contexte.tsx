import type { Context } from "@open-dpe-logement/client";
import { Terme } from "@/components/fiche/terme";
import { Enum } from "@/components/web-components";
import { decimal } from "./format";

/**
 * Niveau de performance de l'enveloppe selon Ubat, en W/(m².K) :
 * seuils de l'arrêté du 31 mars 2021, annexe 8 (repris par `web-components`).
 */
const niveauUbat = (ubat: number): string => {
  if (ubat <= 0.45) return "très bonne";
  if (ubat <= 0.65) return "bonne";
  if (ubat <= 0.85) return "moyenne";
  return "insuffisante";
};

/** « Dans ce logement » : Ubat, confort d'été et inertie. */
export function ContextePerformanceEnveloppe({ engine }: { engine: Context }) {
  const ubat = engine.evalue("enveloppe . ubat");
  // Non applicable à un DPE immeuble : indicateur propre au logement
  const confortEte = engine.applicable("enveloppe . confort ete") ? engine.evalue("enveloppe . confort ete") : null;
  const inertie = engine.evalue("enveloppe . inertie");

  return (
    <ul className="list">
      <li>
        <Terme id="ubat">Ubat</Terme> = <b>{decimal(ubat)} W/(m².K)</b> : performance de l'enveloppe{" "}
        <b>{niveauUbat(ubat)}</b>.
      </li>
      <li>
        {confortEte && (
          <>
            <Terme id="confort-ete">Confort d'été</Terme> :{" "}
            <b><Enum name="enveloppe:confort-ete" value={confortEte} /></b>.{" "}
          </>
        )}
        <Terme id="inertie">Inertie</Terme> : <b><Enum name="enveloppe:inertie" value={inertie} /></b>.
      </li>
    </ul>
  );
}
