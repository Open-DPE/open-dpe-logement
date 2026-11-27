import { type Context } from "@open-dpe-logement/client";
import { ClasseClimat, ClasseEnergie, Icon } from "@/components/web-components";
import { Card, CardContent } from "@/components/ui/card"
import { DpeCardHeader } from "./dpe-card-header"
import { Legende } from "./legende";

interface Props { engine: Context; }

export function Performance({ engine }: Props) {
  const { evalue } = engine;
  const etiquette_energie = evalue("diagnostic . etiquette energie");
  const etiquette_climat = evalue("diagnostic . etiquette climat");
  const cef = evalue("diagnostic . cef . m²");
  const cep = evalue("diagnostic . cep . m²");
  const eges = evalue("diagnostic . eges . m²");

  return (
    <Card>
      <DpeCardHeader title="Performance globale" slug="performance-globale" engine={engine} />

      <CardContent>
        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Étiquette énergie</span>
          {["F", "G"].includes(etiquette_energie) && (
            <Icon name="passoire" size={42} />
          )}
          <ClasseEnergie className="p-1" value={etiquette_energie} size={24} />
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Étiquette climat</span>
          <ClasseClimat className="p-1" value={etiquette_climat} size={24} />
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Consommations d'énergie finale</span>
          <span className="font-medium">{Math.round(cef)}</span>
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Consommations d'énergie primaire</span>
          <span className="font-medium">{Math.round(cep)}</span>
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Émissions de gaz à effet de serre</span>
          <span className="font-medium">{Math.round(eges)}</span>
        </div>

        <Legende>
          <ul className="list">
            <li>Consommations d'énergie finale en kWh/m².an</li>
            <li>Consommations d'énergie primaire en kWh/m².an</li>
            <li>Émissions de gaz à effet de serre en kgCO₂/m².an</li>
          </ul>
        </Legende>
      </CardContent>
    </Card>
  )
}
