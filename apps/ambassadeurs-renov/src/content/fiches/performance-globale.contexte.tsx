import type { Context } from "@open-dpe-logement/client";
import { Terme } from "@/components/fiche/terme";
import { arrondi } from "./format";

/** « Dans ce logement » : classes, indicateurs au m² et passoire énergétique. */
export function ContextePerformanceGlobale({ engine }: { engine: Context }) {
  const classe = engine.evalue("diagnostic . etiquette energie");
  const climat = engine.evalue("diagnostic . etiquette climat");
  const cep = engine.evalue("diagnostic . cep . m²");
  const cef = engine.evalue("diagnostic . cef . m²");
  const eges = engine.evalue("diagnostic . eges . m²");
  const passoire = classe === "F" || classe === "G";

  return (
    <ul className="list">
      <li>
        Classe du DPE : <b>{classe}</b>, pour {arrondi(cep)} kWh d'énergie primaire et {arrondi(eges)} kgCO₂
        par m² et par an. <Terme id="etiquette-climat">Étiquette climat</Terme> : <b>{climat}</b>.
      </li>
      <li>
        {passoire ? (
          <>
            C'est une <Terme id="passoire">passoire énergétique</Terme> : il doit être rénové pour pouvoir
            être loué (classe G depuis 2025, classe F à partir de 2028).
          </>
        ) : (
          <>
            Ce n'est pas une <Terme id="passoire">passoire énergétique</Terme> (classes F et G).
          </>
        )}
      </li>
      {cep > cef && (
        <li>
          En <Terme id="ef">énergie finale</Terme>, le logement consomme {arrondi(cef)} kWh/m².an. L'écart
          avec l'énergie primaire vient de l'électricité, comptée × 1,9.
        </li>
      )}
    </ul>
  );
}
