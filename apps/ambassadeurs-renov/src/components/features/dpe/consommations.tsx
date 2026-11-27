import { type Context, common } from "@open-dpe-logement/client";
import { useState } from "react";
import { IconEnergie, IconUsage, Enum } from "@/components/web-components";
import { Card, CardContent } from "@/components/ui/card"
import { DpeCardHeader } from "./dpe-card-header"
import { UniteSwitch } from "./unite-switch";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Legende } from "./legende";

interface Props { engine: Context; }

export function Consommations({ engine }: Props) {
  const { evalue } = engine;
  const [showPercent, setShowPercent] = useState(true);

  // Performances par usage, puis par énergie au sein de chaque usage
  const cef = evalue("diagnostic . cef");
  const cep = evalue("diagnostic . cep");
  const eges = evalue("diagnostic . eges");

  const total = { cef: cef.total, cep: cep.total, eges: eges.total };
  const usages = Object.values(common.Usage);
  const energies = Object.values(common.Energie);

  // Somme d'une énergie sur l'ensemble des usages
  const sommeEnergie = (performance: typeof cef, energie: common.Energie) =>
    usages.reduce((acc, usage) => acc + (performance[usage]?.[energie] ?? 0), 0);

  // Lignes nulles masquées : énergie ou usage absent du logement
  const nonNulle = (item: { cef: number; cep: number; eges: number }) =>
    item.cef !== 0 || item.cep !== 0 || item.eges !== 0;

  const tableParEnergie = energies
    .map((energie) => ({
      key: energie,
      cef: sommeEnergie(cef, energie),
      cep: sommeEnergie(cep, energie),
      eges: sommeEnergie(eges, energie),
    }))
    .filter(nonNulle);

  const tableParUsage = usages
    .map((usage) => ({
      key: usage,
      cef: cef[usage]?.total ?? 0,
      cep: cep[usage]?.total ?? 0,
      eges: eges[usage]?.total ?? 0,
    }))
    .filter(nonNulle);

  const formatValue = (value: number, total: number) => {
    if (showPercent) {
      return total > 0 ? `${Math.round((value / total) * 100)} %` : "0 %";
    }
    return Math.round(value).toLocaleString("fr-FR");
  };

  return (
    <Card>
      <DpeCardHeader title="Consommations" slug="consommations" engine={engine} />

      <CardContent>
        <UniteSwitch unite="kWh" checked={showPercent} onCheckedChange={setShowPercent} />

        <ScrollArea>
          <table className="table text-center">
            <thead>
              <tr>
                <th>Energie</th>
                <th>EF</th>
                <th>EP</th>
                <th>EGES</th>
              </tr>
            </thead>

            <tbody>
              {tableParEnergie.map((item) => (
                <tr key={item.key}>
                  <td className="w-full gap-2">
                    <div className="flex items-center gap-2">
                      <IconEnergie className="icon-primary" value={item.key} />
                      <Enum value={item.key} name="energie" />
                    </div>
                  </td>
                  <td>{formatValue(item.cef, total.cef)}</td>
                  <td>{formatValue(item.cep, total.cep)}</td>
                  <td>{formatValue(item.eges, total.eges)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td>{showPercent ? "100 %" : Math.trunc(total.cef).toLocaleString("fr-FR")}</td>
                <td>{showPercent ? "100 %" : Math.trunc(total.cep).toLocaleString("fr-FR")}</td>
                <td>{showPercent ? "100 %" : Math.trunc(total.eges).toLocaleString("fr-FR")}</td>
              </tr>
            </tfoot>
          </table>

          <table className="table scrollbar-x-none xl:overflow-x-auto mt-8 text-center">
            <thead>
              <tr>
                <th>Usage</th>
                <th>EF</th>
                <th>EP</th>
                <th>EGES</th>
              </tr>
            </thead>

            <tbody>
              {tableParUsage.map((item) => (
                <tr key={item.key}>
                  <td className="w-full">
                    <div className="flex items-center gap-2">
                      <IconUsage className="icon-primary" value={item.key} />
                      <Enum value={item.key} name="usage" />
                    </div>
                  </td>
                  <td>{formatValue(item.cef, total.cef)}</td>
                  <td>{formatValue(item.cep, total.cep)}</td>
                  <td>{formatValue(item.eges, total.eges)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td>{showPercent ? "100 %" : Math.trunc(total.cef).toLocaleString("fr-FR")}</td>
                <td>{showPercent ? "100 %" : Math.trunc(total.cep).toLocaleString("fr-FR")}</td>
                <td>{showPercent ? "100 %" : Math.trunc(total.eges).toLocaleString("fr-FR")}</td>
              </tr>
            </tfoot>
          </table>

          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <Legende>
          <ul className="list">
            <li><b>CEF : </b>Consommations d'énergie finale en kWh/an</li>
            <li><b>CEP : </b>Consommations d'énergie primaire en kWh/an</li>
            <li><b>EGES : </b>Emissions de gaz à effet de serre en kgCO₂/an</li>
          </ul>
        </Legende>
      </CardContent>
    </Card>
  );
}
