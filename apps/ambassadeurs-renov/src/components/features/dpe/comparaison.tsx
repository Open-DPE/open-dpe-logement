import { type Context } from "@open-dpe-logement/client";
import { ClasseClimat, ClasseEnergie, Icon } from "@/components/web-components";
import { Card, CardContent } from "@/components/ui/card"
import { DpeCardHeader } from "./dpe-card-header"
import { Legende } from "./legende";

interface Props { avant: Context; apres: Context; }

export function Comparaison({ avant, apres }: Props) {
  return (
    <Card>
      <DpeCardHeader title="Performance globale" slug="performance-globale" />

      <CardContent>
        <div className="flex items-center gap-2 h-[40px]">
          {["F", "G"].includes(avant.evalue("diagnostic . etiquette energie")) && (
            <Icon name="passoire" size={42} />
          )}
          <ClasseEnergie className="p-1" value={avant.evalue("diagnostic . etiquette energie")} size={24} />

          <span className="grow text-center">Étiquette énergie</span>

          {["F", "G"].includes(apres.evalue("diagnostic . etiquette energie")) && (
            <Icon name="passoire" size={42} />
          )}
          <ClasseEnergie className="p-1" value={apres.evalue("diagnostic . etiquette energie")} size={24} />
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <ClasseClimat className="p-1" value={avant.evalue("diagnostic . etiquette climat")} size={24} />
          <span className="grow text-center">Étiquette climat</span>
          <ClasseClimat className="p-1" value={apres.evalue("diagnostic . etiquette climat")} size={24} />
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="font-medium">{Math.round(avant.evalue("diagnostic . cef . m²"))}</span>
          <span className="grow text-center">Consommations d'énergie finale</span>
          <span className="font-medium">{Math.round(apres.evalue("diagnostic . cef . m²"))}</span>
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="font-medium">{Math.round(avant.evalue("diagnostic . cep . m²"))}</span>
          <span className="grow text-center">Consommations d'énergie primaire</span>
          <span className="font-medium">{Math.round(apres.evalue("diagnostic . cep . m²"))}</span>
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="font-medium">{Math.round(avant.evalue("diagnostic . eges . m²"))}</span>
          <span className="grow text-center">Émissions de gaz à effet de serre</span>
          <span className="font-medium">{Math.round(apres.evalue("diagnostic . eges . m²"))}</span>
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
