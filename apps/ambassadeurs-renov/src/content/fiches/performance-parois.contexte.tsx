import type { Context } from "@open-dpe-logement/client";
import { Terme } from "@/components/fiche/terme";
import { arrondi, decimal } from "./format";

type Paroi = {
  description: string;
  u: number;
  dp: number;
  /** Seuil de U à partir duquel la performance est insuffisante. */
  seuil: number;
};

/**
 * Seuils « insuffisante » de l'arrêté du 31 mars 2021, annexe 8 (repris par
 * `web-components`), en W/(m².K).
 */
const SEUIL = { mur: 0.65, plancherBas: 0.65, menuiserie: 3 } as const;
const SEUIL_PLANCHER_HAUT = { plancher: 0.3, rampants: 0.3, terrasse: 0.35 } as const;

/** « Dans ce logement » : paroi qui perd le plus, parois insuffisantes. */
export function ContextePerformanceParois({ engine }: { engine: Context }) {
  const { evalue, situation } = engine;
  const { enveloppe } = situation;

  const parois: Paroi[] = [
    ...enveloppe.murs.map((p) => ({
      description: p.description,
      u: evalue("enveloppe . mur . u", p),
      dp: evalue("enveloppe . mur . dp", p),
      seuil: SEUIL.mur,
    })),
    ...enveloppe.planchers_bas.map((p) => ({
      description: p.description,
      u: evalue("enveloppe . plancher bas . u", p),
      dp: evalue("enveloppe . plancher bas . dp", p),
      seuil: SEUIL.plancherBas,
    })),
    ...enveloppe.planchers_hauts.map((p) => ({
      description: p.description,
      u: evalue("enveloppe . plancher haut . u", p),
      dp: evalue("enveloppe . plancher haut . dp", p),
      seuil: SEUIL_PLANCHER_HAUT[p.configuration],
    })),
    ...enveloppe.baies.map((p) => ({
      description: p.description,
      u: evalue("enveloppe . baie . u", p),
      dp: evalue("enveloppe . baie . dp", p),
      seuil: SEUIL.menuiserie,
    })),
    ...enveloppe.portes.map((p) => ({
      description: p.description,
      u: evalue("enveloppe . porte . u", p),
      dp: evalue("enveloppe . porte . dp", p),
      seuil: SEUIL.menuiserie,
    })),
  ];

  if (parois.length === 0) return null;

  const [plusDeperditive] = [...parois].sort((a, b) => b.dp - a.dp);
  const insuffisantes = parois.filter((p) => p.u >= p.seuil).length;

  return (
    <ul className="list">
      <li>
        Paroi qui perd le plus de chaleur : <b>{plusDeperditive!.description}</b>, {arrondi(plusDeperditive!.dp)}{" "}
        W/K avec <Terme id="u">U</Terme> = {decimal(plusDeperditive!.u)} W/(m².K).
      </li>
      <li>
        {insuffisantes === 0 ? (
          <>Aucune paroi n'a une performance insuffisante.</>
        ) : (
          <>
            <b>{insuffisantes}</b> paroi{insuffisantes > 1 ? "s" : ""} sur {parois.length} ont une performance{" "}
            <b>insuffisante</b> (en rouge dans le tableau).
          </>
        )}
      </li>
    </ul>
  );
}
