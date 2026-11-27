import { useId } from "react";
import { ETIQUETTE_CLIMAT, ETIQUETTE_ENERGIE } from "./couleurs";
import { Repere } from "./repere";

const LETTRES = ["A", "B", "C", "D", "E", "F", "G"] as const;

// Seuils du DPE 2021 (logement), bornes hautes exclues : alignés sur le
// moteur (`diagnostic . etiquette energie`), qui compare en « < »
const SEUILS_ENERGIE = ["< 70", "< 110", "< 180", "< 250", "< 330", "< 420", "≥ 420"];
const SEUILS_CLIMAT = ["< 6", "< 11", "< 30", "< 50", "< 70", "< 100", "≥ 100"];

// Exemple illustré : énergie D, climat E, classe retenue E
const EXEMPLE_ENERGIE = 3;
const EXEMPLE_CLIMAT = 4;

function Echelle({
  x,
  couleurs,
  seuils,
  selection,
}: {
  x: number;
  couleurs: readonly string[];
  seuils: readonly string[];
  selection: number;
}) {
  // Classes sur fond clair : lettre foncée pour rester lisible
  const clair: readonly number[] = couleurs === ETIQUETTE_ENERGIE ? [2, 3, 4] : [0, 1];

  return (
    <g>
      {LETTRES.map((lettre, i) => {
        const y = 44 + i * 19;
        const largeur = 34 + i * 9;
        return (
          <g key={lettre}>
            <rect
              x={x}
              y={y}
              width={largeur}
              height={15}
              rx={2}
              fill={couleurs[i]}
              stroke={i === selection ? "currentColor" : "none"}
              strokeWidth={2.5}
            />
            <text x={x + 5} y={y + 12} fontSize={11} fontWeight={700} fill={clair.includes(i) ? "#1f2937" : "#fff"}>
              {lettre}
            </text>
            <text x={x + largeur + 4} y={y + 11} fontSize={8} fill="currentColor">
              {seuils[i]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/**
 * Les deux étiquettes du DPE et la règle du double seuil : la classe retenue
 * est la plus mauvaise des deux.
 *
 * Redessiné d'après les fiches mémo FEEBAT M0.1.1 et M0.1.2.
 */
export function SchemaEtiquettes() {
  const id = useId();

  return (
    <svg
      viewBox="0 0 320 210"
      role="img"
      aria-labelledby={`${id}-titre ${id}-desc`}
      className="w-full h-auto max-w-[420px] mx-auto"
    >
      <title id={`${id}-titre`}>Les deux étiquettes du DPE</title>
      <desc id={`${id}-desc`}>
        À gauche l'échelle énergie, de A (moins de 70 kWh/m².an) à G (420 ou plus). À droite l'échelle
        climat, de A (moins de 6 kgCO₂/m².an) à G (100 ou plus). Dans l'exemple, l'énergie est en D et le
        climat en E : la classe du DPE est E, la plus mauvaise des deux.
      </desc>

      {/* 1. Énergie primaire */}
      <Repere x={22} y={18} n={1} />
      <text x={36} y={16} fontSize={11} fontWeight={700} fill="currentColor">Énergie</text>
      <text x={36} y={29} fontSize={8} fill="currentColor">kWh d'énergie primaire / m².an</text>
      <Echelle x={14} couleurs={ETIQUETTE_ENERGIE} seuils={SEUILS_ENERGIE} selection={EXEMPLE_ENERGIE} />

      {/* 2. Émissions de gaz à effet de serre */}
      <Repere x={178} y={18} n={2} />
      <text x={192} y={16} fontSize={11} fontWeight={700} fill="currentColor">Climat</text>
      <text x={192} y={29} fontSize={8} fill="currentColor">kgCO₂ / m².an</text>
      <Echelle x={170} couleurs={ETIQUETTE_CLIMAT} seuils={SEUILS_CLIMAT} selection={EXEMPLE_CLIMAT} />

      {/* 3. Classe retenue : la plus mauvaise des deux */}
      <Repere x={22} y={192} n={3} />
      <text x={36} y={196} fontSize={11} fill="currentColor">
        Exemple : énergie <tspan fontWeight={700}>D</tspan> + climat <tspan fontWeight={700}>E</tspan> → DPE
      </text>
      <rect x={244} y={181} width={22} height={20} rx={3} fill={ETIQUETTE_ENERGIE[EXEMPLE_CLIMAT]} />
      <text x={255} y={196} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1f2937">E</text>
    </svg>
  );
}
