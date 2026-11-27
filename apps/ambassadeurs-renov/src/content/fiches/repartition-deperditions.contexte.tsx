import type { Context } from "@open-dpe-logement/client";
import { Terme } from "@/components/fiche/terme";
import { arrondi, pourcent } from "./format";

type Poste = {
  libelle: string;
  valeur: number;
  /** Piste de travaux quand le poste est le premier du logement. */
  piste: string;
};

/** « Dans ce logement » : lecture des déperditions du logement affiché. */
export function ContexteDeperditions({ engine }: { engine: Context }) {
  const dp = engine.evalue("enveloppe . dp");
  const pt = engine.evalue("enveloppe . pt");
  const dr = engine.evalue("ventilation . dr");

  // Les six postes de la carte « Répartition des déperditions »
  const postes: Poste[] = [
    { libelle: "les murs", valeur: dp.mur, piste: "isoler les murs" },
    { libelle: "la toiture", valeur: dp.plancher_haut, piste: "isoler la toiture ou les combles" },
    { libelle: "les planchers", valeur: dp.plancher_bas, piste: "isoler les planchers bas" },
    { libelle: "les menuiseries", valeur: dp.baie + dp.porte, piste: "remplacer les fenêtres et les portes" },
    { libelle: "les ponts thermiques", valeur: pt, piste: "traiter les ponts thermiques, par exemple par une isolation par l'extérieur" },
    { libelle: "le renouvellement d'air", valeur: dr, piste: "améliorer l'étanchéité à l'air et installer une ventilation performante" },
  ];

  const total = postes.reduce((acc, p) => acc + p.valeur, 0);
  if (total <= 0) return null;

  const [premier] = [...postes].sort((a, b) => b.valeur - a.valeur);
  // Puissance perdue par une nuit à 0 °C pour maintenir 19 °C : total (W/K) × 19 K
  const puissance = (total * 19) / 1000;

  return (
    <ul className="list">
      <li>
        Premier poste : <b>{premier!.libelle}</b>, soit <b>{pourcent(premier!.valeur, total)} %</b> des
        déperditions ({arrondi(premier!.valeur)} sur {arrondi(total)} <Terme id="w-k">W/K</Terme>). Piste de
        travaux : {premier!.piste}.
      </li>
      <li>
        Les <Terme id="pont-thermique">ponts thermiques</Terme> pèsent <b>{pourcent(pt, total)} %</b> des
        déperditions. Ils représentent souvent 10 à 30 % du total.
      </li>
      <li>
        Par une nuit à 0 °C, ce logement perd environ{" "}
        <b>{puissance.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kW</b> pour rester à 19 °C :
        c'est la puissance que le chauffage doit fournir.
      </li>
    </ul>
  );
}
