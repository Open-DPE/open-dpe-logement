import { type Context, common, generateur as gen, ventilation } from "@open-dpe-logement/client";
import { useState } from "react";
import { Enum } from "@/components/web-components";
import { Card, CardContent } from "@/components/ui/card"
import { DpeCardHeader } from "./dpe-card-header"
import { UniteSwitch } from "./unite-switch";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Filtre } from "./filtre";
import { Legende } from "./legende";

interface Props { engine: Context; }

type Filtre = "tout" | "chauffage" | "ecs" | "refroidissement" | "ventilation";

const FILTRES: readonly { value: Filtre; label: string }[] = [
  { value: "tout", label: "Tous" },
  { value: "chauffage", label: "Chauffage" },
  { value: "ecs", label: "Eau chaude" },
  { value: "refroidissement", label: "Refroidissement" },
  { value: "ventilation", label: "Ventilation" },
];

/** Indicateur de performance d'un générateur : libellé et valeur formatée. */
type Indicateur = { label: string; valeur: string };

/** Consommations et émissions annuelles d'un équipement pour un usage. */
type Bilan = { cef: number; cep: number; eges: number };

type Ligne = {
  key: string;
  filtre: Exclude<Filtre, "tout">;
  description: string;
  energie: string | null;
  indicateur: Indicateur | null;
  bilan: Bilan;
};

const nombre = (value: number) =>
  value.toLocaleString("fr-FR", { maximumFractionDigits: 2 });

/** Rpn : ratio (≤ 1,5) affiché en pourcentage. */
const pourcentage = (value: number) =>
  `${(value * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;

export function Equipements({ engine }: Props) {
  const { situation, applicable, evalue } = engine;
  const [filtre, setFiltre] = useState<Filtre>("tout");
  const [showPercent, setShowPercent] = useState(true);

  // Bilan d'un générateur pour l'usage de la ligne : un générateur mixte
  // (chauffage + ECS) a une ligne par usage, sans double compte
  const bilanGenerateur = (
    g: gen.Generateur,
    usage: "chauffage" | "ecs" | "refroidissement",
  ): Bilan => ({
    cef: evalue("generateur . cef", g)[usage]?.total ?? 0,
    cep: evalue("generateur . cep", g)[usage]?.total ?? 0,
    eges: evalue("generateur . eges", g)[usage]?.total ?? 0,
  });

  // Indicateur retenu selon l'usage et le type de générateur, valeur calculée
  // par le moteur (déclarée, à défaut forfaitaire)
  const indicateurChauffage = (g: gen.GenerateurChauffage): Indicateur | null => {
    if (applicable("chauffage . generateur . scop", g))
      return { label: "SCOP", valeur: nombre(evalue("chauffage . generateur . scop", g)) };
    if (applicable("generateur . rpn", g))
      return { label: "Rpn", valeur: pourcentage(evalue("generateur . rpn", g)) };
    return null;
  };

  const indicateurEcs = (g: gen.GenerateurEcs): Indicateur | null => {
    if (applicable("ecs . generateur . cop", g))
      return { label: "COP", valeur: nombre(evalue("ecs . generateur . cop", g)) };
    if (applicable("generateur . rpn", g))
      return { label: "Rpn", valeur: pourcentage(evalue("generateur . rpn", g)) };
    return null;
  };

  const indicateurRefroidissement = (g: gen.GenerateurRefroidissement): Indicateur => ({
    label: "EER",
    valeur: nombre(evalue("refroidissement . generateur . eer", g)),
  });

  // Un générateur partagé par plusieurs systèmes d'un même usage n'est listé
  // qu'une fois ; un générateur mixte (chauffage + ECS) l'est pour chaque usage.
  const generateurs = <G extends gen.Generateur>(
    usage: "chauffage" | "ecs" | "refroidissement",
    installations: ReadonlyArray<{ systemes: ReadonlyArray<{ generateur: G }> }>,
    indicateur: (g: G) => Indicateur | null,
  ): Ligne[] => {
    const vus = new Map<string, Ligne>();
    for (const { systemes } of installations) {
      for (const { generateur } of systemes) {
        if (vus.has(generateur.reference)) continue;
        vus.set(generateur.reference, {
          key: `${usage}:${generateur.reference}`,
          filtre: usage,
          description: generateur.description,
          energie: generateur.energie,
          indicateur: indicateur(generateur),
          bilan: bilanGenerateur(generateur, usage),
        });
      }
    }
    return [...vus.values()];
  };

  const lignes: Ligne[] = [
    ...generateurs("chauffage", situation.chauffage.installations, indicateurChauffage),
    ...generateurs("ecs", situation.ecs.installations, indicateurEcs),
    ...generateurs("refroidissement", situation.refroidissement.installations, indicateurRefroidissement),
    ...situation.ventilation.installations
      .filter((installation) => !ventilation.installation.isVentilationNaturelle(installation))
      .map((installation) => ({
        key: `ventilation:${installation.reference}`,
        filtre: "ventilation" as const,
        description: installation.description,
        energie: common.Energie.electricite,
        indicateur: null,
        bilan: {
          cef: evalue("ventilation . installation . cef", installation).total,
          cep: evalue("ventilation . installation . cep", installation).total,
          eges: evalue("ventilation . installation . eges", installation).total,
        },
      })),
  ];

  // Seuls les usages présents dans le logement sont proposés
  const options = FILTRES.filter(
    (f) => f.value === "tout" || lignes.some((l) => l.filtre === f.value),
  );
  const visibles = filtre === "tout" ? lignes : lignes.filter((l) => l.filtre === filtre);

  // Totaux de la sélection : les pourcentages s'y rapportent
  const total: Bilan = {
    cef: visibles.reduce((acc, l) => acc + l.bilan.cef, 0),
    cep: visibles.reduce((acc, l) => acc + l.bilan.cep, 0),
    eges: visibles.reduce((acc, l) => acc + l.bilan.eges, 0),
  };

  const formatValue = (value: number, total: number) => {
    if (showPercent) {
      return total > 0 ? `${Math.round((value / total) * 100)} %` : "0 %";
    }
    return Math.round(value).toLocaleString("fr-FR");
  };

  const formatTotal = (value: number) =>
    showPercent ? "100 %" : Math.round(value).toLocaleString("fr-FR");

  return (
    <Card>
      <DpeCardHeader title="Équipements" slug="performance-equipements" engine={engine} />

      <CardContent>
        <Filtre value={filtre} onChange={setFiltre} options={options} />

        <UniteSwitch unite="kWh" checked={showPercent} onCheckedChange={setShowPercent} />

        <ScrollArea>
          <table className="table text-center">
            <thead>
              <tr>
                {/* Usage donné par le filtre, énergie sous la description : place
                    libre pour d'autres données numériques */}
                <th className="text-left">DESCRIPTION</th>
                <th className="min-w-14!">PERF.</th>
                <th className="min-w-12!">EF</th>
                <th className="min-w-12!">EP</th>
                <th className="min-w-12!">EGES</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((item) => (
                <tr key={item.key}>
                  <td className="w-full text-left whitespace-normal! pr-2!">
                    <span className="flex flex-col leading-tight">
                      <span>{item.description}</span>
                      {item.energie && (
                        <span className="text-xs font-semibold">
                          <Enum name="energie" value={item.energie} />
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="min-w-14!">
                    {item.indicateur ? (
                      <span className="flex flex-col items-center leading-tight">
                        <span className="text-xs text-muted-foreground">{item.indicateur.label}</span>
                        <span className="font-medium">{item.indicateur.valeur}</span>
                      </span>
                    ) : "-"}
                  </td>
                  <td className="min-w-12!">{formatValue(item.bilan.cef, total.cef)}</td>
                  <td className="min-w-12!">{formatValue(item.bilan.cep, total.cep)}</td>
                  <td className="min-w-12!">{formatValue(item.bilan.eges, total.eges)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td className="min-w-14!" />
                <td className="min-w-12!">{formatTotal(total.cef)}</td>
                <td className="min-w-12!">{formatTotal(total.cep)}</td>
                <td className="min-w-12!">{formatTotal(total.eges)}</td>
              </tr>
            </tfoot>
          </table>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <Legende>
          <ul className="list">
            <li><b>Rpn : </b>Rendement à pleine charge d'un générateur à combustion</li>
            <li><b>SCOP : </b>Coefficient de performance saisonnier d'une pompe à chaleur (chauffage)</li>
            <li><b>COP : </b>Coefficient de performance d'un chauffe-eau thermodynamique ou d'une pompe à chaleur (eau chaude)</li>
            <li><b>EER : </b>Efficacité énergétique en refroidissement</li>
            <li><b>EF : </b>Consommations d'énergie finale en kWh/an</li>
            <li><b>EP : </b>Consommations d'énergie primaire en kWh/an</li>
            <li><b>EGES : </b>Émissions de gaz à effet de serre en kgCO₂/an</li>
          </ul>
        </Legende>
      </CardContent>
    </Card>
  )
}
