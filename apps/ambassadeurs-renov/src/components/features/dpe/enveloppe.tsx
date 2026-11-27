import { type Context } from "@open-dpe-logement/client";
import { ConfortEte, Enum, PerformanceEnveloppe } from "@/components/web-components";
import { Card, CardContent } from "@/components/ui/card"
import { DpeCardHeader } from "./dpe-card-header"
import { Legende } from "./legende";
import { boolval } from "./utils";

interface Props { engine: Context; }

export function Enveloppe({ engine }: Props) {
  const { applicable, evalue, situation } = engine;
  return (
    <Card>
      <DpeCardHeader title="Performance de l'enveloppe" slug="performance-enveloppe" engine={engine} />

      <CardContent>
        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Ubat</span>
          <PerformanceEnveloppe className="font-medium p-1" ubat={evalue("enveloppe . ubat")} />
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Confort été</span>
          <ConfortEte className="font-medium uppercase p-1" value={applicable("enveloppe . confort ete") ? evalue("enveloppe . confort ete") : undefined} />
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Déperditions thermiques</span>
          <span className="font-medium">{Math.round(evalue("enveloppe . gv"))} W/K</span>
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Inertie</span>
          <span className="font-medium"><Enum value={evalue("enveloppe . inertie")} name="enveloppe:inertie" /></span>
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Isolation des planchers hauts</span>
          <span className="font-medium">{boolval(applicable("enveloppe . isolation planchers hauts") ? evalue("enveloppe . isolation planchers hauts") : null)}</span>
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Logement traversant</span>
          <span className="font-medium">{boolval(evalue("enveloppe . logement traversant"))}</span>
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Présence de protections solaires</span>
          <span className="font-medium">{boolval(evalue("enveloppe . protection solaire"))}</span>
        </div>

        <div className="flex items-center gap-2 h-[40px]">
          <span className="grow">Présence de brasseurs d'air</span>
          <span className="font-medium">{boolval(situation.enveloppe.brasseurs_air)}</span>
        </div>

        <Legende>
          <ul className="list">
            <li><b>Ubat : </b>Coefficient de déperditions thermiques du bâtiment</li>
            <li><b>Déperditions : </b>Somme de l'ensemble des déperditions thermiques</li>
          </ul>
        </Legende>
      </CardContent>
    </Card>
  )
}
