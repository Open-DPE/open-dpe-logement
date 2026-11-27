import { useState } from "react";
import { type Context } from "@open-dpe-logement/client";
import { RepartitionDeperditions } from "@/components/web-components";
import { Card, CardContent } from "@/components/ui/card"
import { DpeCardHeader } from "./dpe-card-header"
import { UniteSwitch } from "./unite-switch";
import { objectToHundred } from "./utils";

interface Props { engine: Context; }

export function Deperditions({ engine }: Props) {
  const [showPercent, setShowPercent] = useState(true);

  const dp = engine.evalue("enveloppe . dp")
  const pt = engine.evalue("enveloppe . pt")
  const dr = engine.evalue("ventilation . dr")
  const values = {
    dp_murs: dp.mur,
    dp_planchers_hauts: dp.plancher_haut,
    dp_planchers_bas: dp.plancher_bas,
    dp_baies: dp.baie,
    dp_portes: dp.porte,
    dr,
    pt,
  };

  const percentValues = objectToHundred(values);
  return (
    <Card>
      <DpeCardHeader title="Répartition des déperditions" slug="repartition-deperditions" engine={engine} />

      <CardContent>
        <UniteSwitch unite="W/K" checked={showPercent} onCheckedChange={setShowPercent} />

        <div className="max-w-[360px] m-auto">
          <RepartitionDeperditions
            size={800}
            percent={showPercent}
            dp-murs={showPercent ? percentValues.dp_murs : values.dp_murs}
            dp-planchers-bas={showPercent ? percentValues.dp_planchers_bas : values.dp_planchers_bas}
            dp-planchers-hauts={showPercent ? percentValues.dp_planchers_hauts : values.dp_planchers_hauts}
            dp-baies={showPercent ? percentValues.dp_baies : values.dp_baies}
            dp-portes={showPercent ? percentValues.dp_portes : values.dp_portes}
            dr={showPercent ? percentValues.dr : values.dr}
            pt={showPercent ? percentValues.pt : values.pt}
          />
        </div>
      </CardContent>
    </Card>
  )
}
