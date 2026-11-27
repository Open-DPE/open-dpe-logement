import { type Context, common } from "@open-dpe-logement/client";
import { Enum } from "@/components/web-components";
import { arrondi, pourcent } from "./format";

/** « Dans ce logement » : premier usage, énergie la plus émettrice, conversion de l'électricité. */
export function ContexteConsommations({ engine }: { engine: Context }) {
  const cef = engine.evalue("diagnostic . cef");
  const cep = engine.evalue("diagnostic . cep");
  const eges = engine.evalue("diagnostic . eges");

  const usages = Object.values(common.Usage);
  const energies = Object.values(common.Energie);

  // Somme d'une énergie sur l'ensemble des usages
  const parEnergie = (performance: typeof cef, energie: common.Energie) =>
    usages.reduce((acc, usage) => acc + (performance[usage]?.[energie] ?? 0), 0);

  const [premierUsage] = usages
    .map((usage) => ({ usage, valeur: cef[usage]?.total ?? 0 }))
    .sort((a, b) => b.valeur - a.valeur);

  const [plusEmettrice] = energies
    .map((energie) => ({ energie, valeur: parEnergie(eges, energie) }))
    .sort((a, b) => b.valeur - a.valeur);

  const electriciteEf = parEnergie(cef, common.Energie.electricite);
  const electriciteEp = parEnergie(cep, common.Energie.electricite);

  return (
    <ul className="list">
      {premierUsage && premierUsage.valeur > 0 && (
        <li>
          Premier poste de consommation : <b><Enum name="usage" value={premierUsage.usage} /></b>, soit{" "}
          <b>{pourcent(premierUsage.valeur, cef.total)} %</b> de l'énergie finale ({arrondi(premierUsage.valeur)}{" "}
          sur {arrondi(cef.total)} kWh/an).
        </li>
      )}
      {plusEmettrice && plusEmettrice.valeur > 0 && (
        <li>
          Énergie la plus émettrice : <b><Enum name="energie" value={plusEmettrice.energie} /></b>, avec{" "}
          <b>{pourcent(plusEmettrice.valeur, eges.total)} %</b> des émissions ({arrondi(plusEmettrice.valeur)}{" "}
          kgCO₂/an).
        </li>
      )}
      {electriciteEf > 0 && (
        <li>
          Électricité : {arrondi(electriciteEf)} kWh livrés au compteur comptent pour {arrondi(electriciteEp)}{" "}
          kWh d'énergie primaire (× 1,9).
        </li>
      )}
    </ul>
  );
}
