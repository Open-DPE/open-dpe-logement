import { type Context } from "@open-dpe-logement/client";
import { type ReactNode, useState } from "react";
import { PerformanceEnveloppe, PerformanceMur, PerformanceMenuiserie, PerformancePlancherBas, PerformancePlancherHaut } from "@/components/web-components";
import { Card, CardContent } from "@/components/ui/card"
import { DpeCardHeader } from "./dpe-card-header"
import { UniteSwitch } from "./unite-switch";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Filtre } from "./filtre";
import { Legende } from "./legende";

interface Props { engine: Context; }

type Groupe = "tout" | "mur" | "plafond" | "plancher" | "menuiserie";

const GROUPES: readonly { value: Groupe; label: string }[] = [
  { value: "tout", label: "Toutes" },
  { value: "mur", label: "Murs" },
  { value: "plafond", label: "Plafonds" },
  { value: "plancher", label: "Planchers" },
  { value: "menuiserie", label: "Menuiseries" },
];

type Ligne = {
  key: string;
  groupe: Exclude<Groupe, "tout">;
  description: string;
  u: ReactNode;
  sdep: number;
  dp: number;
};

const U_CLASS = "font-medium p-1 min-w-[40px]";

export function Parois({ engine }: Props) {
  const { evalue, situation } = engine;
  const { enveloppe } = situation;

  const [showPercent, setShowPercent] = useState(true);
  const [groupe, setGroupe] = useState<Groupe>("tout");

  // Plafonds = planchers hauts, planchers = planchers bas, menuiseries = baies et portes
  const lignes: Ligne[] = [
    ...enveloppe.murs.map((item) => ({
      key: `mur:${item.reference}`,
      groupe: "mur" as const,
      description: item.description,
      u: <PerformanceMur className={U_CLASS} u={evalue("enveloppe . mur . u", item)} />,
      sdep: evalue("enveloppe . mur . sdep", item),
      dp: evalue("enveloppe . mur . dp", item),
    })),
    ...enveloppe.planchers_hauts.map((item) => ({
      key: `plancher-haut:${item.reference}`,
      groupe: "plafond" as const,
      description: item.description,
      u: (
        <PerformancePlancherHaut
          className={U_CLASS}
          configuration={item.configuration}
          u={evalue("enveloppe . plancher haut . u", item)}
        />
      ),
      sdep: evalue("enveloppe . plancher haut . sdep", item),
      dp: evalue("enveloppe . plancher haut . dp", item),
    })),
    ...enveloppe.planchers_bas.map((item) => ({
      key: `plancher-bas:${item.reference}`,
      groupe: "plancher" as const,
      description: item.description,
      u: <PerformancePlancherBas className={U_CLASS} u={evalue("enveloppe . plancher bas . u", item)} />,
      sdep: evalue("enveloppe . plancher bas . sdep", item),
      dp: evalue("enveloppe . plancher bas . dp", item),
    })),
    ...enveloppe.baies.map((item) => ({
      key: `baie:${item.reference}`,
      groupe: "menuiserie" as const,
      description: item.description,
      u: <PerformanceMenuiserie className={U_CLASS} u={evalue("enveloppe . baie . u", item)} />,
      sdep: evalue("enveloppe . baie . sdep", item),
      dp: evalue("enveloppe . baie . dp", item),
    })),
    ...enveloppe.portes.map((item) => ({
      key: `porte:${item.reference}`,
      groupe: "menuiserie" as const,
      description: item.description,
      u: <PerformanceMenuiserie className={U_CLASS} u={evalue("enveloppe . porte . u", item)} />,
      sdep: evalue("enveloppe . porte . sdep", item),
      dp: evalue("enveloppe . porte . dp", item),
    })),
  ];

  // Seules les catégories présentes dans le logement sont proposées
  const options = GROUPES.filter(
    (g) => g.value === "tout" || lignes.some((l) => l.groupe === g.value),
  );
  const visibles = groupe === "tout" ? lignes : lignes.filter((l) => l.groupe === groupe);

  // Totaux de la sélection : les pourcentages s'y rapportent
  const total = {
    sdep: visibles.reduce((acc, l) => acc + l.sdep, 0),
    dp: visibles.reduce((acc, l) => acc + l.dp, 0),
  };

  const formatValue = (value: number, total: number) => {
    if (showPercent) {
      return total > 0 ? `${Math.round((value / total) * 100)} %` : "0 %";
    }
    return Math.round(value).toLocaleString("fr-FR");
  };

  return (
    <Card>
      <DpeCardHeader title="Performance des parois" slug="performance-parois" engine={engine} />

      <CardContent>
        <Filtre value={groupe} onChange={setGroupe} options={options} />

        <UniteSwitch unite="W/K" checked={showPercent} onCheckedChange={setShowPercent} />

        <ScrollArea>
          <table className="table text-center">
            <thead>
              <tr>
                {/* Colonnes numériques resserrées : le tableau tient sur un écran de smartphone */}
                <th>Description</th>
                <th className="min-w-14!">U</th>
                <th className="min-w-14!">SDEP</th>
                <th className="min-w-14!">DP</th>
              </tr>
            </thead>

            <tbody>
              {visibles.map((item) => (
                <tr key={item.key}>
                  <td className="w-full whitespace-normal!">{item.description}</td>
                  <td className="min-w-14!">{item.u}</td>
                  <td className="min-w-14!">{formatValue(item.sdep, total.sdep)}</td>
                  <td className="min-w-14!">{formatValue(item.dp, total.dp)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                {/* Ubat : performance de l'enveloppe entière, sans équivalent par catégorie */}
                <td className="min-w-14!">
                  {groupe === "tout"
                    ? <PerformanceEnveloppe className={U_CLASS} ubat={evalue("enveloppe . ubat")} />
                    : "-"}
                </td>
                <td className="min-w-14!">{showPercent ? "100 %" : Math.trunc(total.sdep).toLocaleString("fr-FR")}</td>
                <td className="min-w-14!">{showPercent ? "100 %" : Math.trunc(total.dp).toLocaleString("fr-FR")}</td>
              </tr>
            </tfoot>
          </table>

          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <Legende>
          <ul className="list">
            <li><b>U : </b>Coefficient de transmission thermique en W/m².K</li>
            <li><b>SDEP : </b>Surface déperditive en m²</li>
            <li><b>DP : </b>Déperditions thermiques en W/K</li>
          </ul>
        </Legende>
      </CardContent>
    </Card>
  )
}
