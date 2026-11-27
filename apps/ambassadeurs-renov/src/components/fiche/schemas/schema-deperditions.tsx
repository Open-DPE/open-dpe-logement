import { useId } from "react";
import { COULEURS } from "./couleurs";
import { Fleche, Repere } from "./repere";

const { structure: STRUCTURE, isolant: ISOLANT, vitrage: VITRAGE, chaleur: CHALEUR, air: AIR } = COULEURS;

/**
 * Coupe d'une maison en hiver : (1) flux de chaleur à travers une paroi,
 * (2) défaut d'étanchéité à l'air autour d'une fenêtre, (3) pont thermique
 * à la jonction mur / plancher, là où l'isolant est interrompu.
 *
 * Redessiné d'après la fiche mémo FEEBAT M1.1.3.
 */
export function SchemaDeperditions() {
  const id = useId();
  const chaleur = `${id}-chaleur`;
  const air = `${id}-air`;

  return (
    <svg
      viewBox="0 0 320 230"
      role="img"
      aria-labelledby={`${id}-titre ${id}-desc`}
      className="w-full h-auto max-w-[420px] mx-auto"
    >
      <title id={`${id}-titre`}>Les déperditions d'une maison en hiver</title>
      <desc id={`${id}-desc`}>
        Coupe d'une maison : la chaleur traverse le mur isolé (repère 1), l'air froid entre autour de la
        fenêtre (repère 2) et la chaleur s'échappe à la jonction entre le mur et le plancher, où
        l'isolant est interrompu (repère 3).
      </desc>

      <defs>
        <Fleche id={chaleur} couleur={CHALEUR} />
        <Fleche id={air} couleur={AIR} />
      </defs>

      {/* Températures */}
      <text x={300} y={34} textAnchor="end" fontSize={11} fill="currentColor">Extérieur</text>
      <text x={300} y={50} textAnchor="end" fontSize={14} fontWeight={700} fill={AIR}>0 °C</text>
      <text x={160} y={136} textAnchor="middle" fontSize={11} fill="currentColor">Intérieur</text>
      <text x={160} y={154} textAnchor="middle" fontSize={16} fontWeight={700} fill={CHALEUR}>19 °C</text>

      {/* Sol */}
      <rect x={0} y={192} width={320} height={38} fill={STRUCTURE} opacity={0.25} />

      {/* Toiture et isolant des combles */}
      <polyline points="40,88 160,24 280,88" fill="none" stroke={STRUCTURE} strokeWidth={6} strokeLinejoin="round" />
      <rect x={66} y={86} width={188} height={10} fill={ISOLANT} />

      {/* Murs (structure) */}
      <rect x={56} y={86} width={10} height={96} fill={STRUCTURE} />
      <rect x={254} y={86} width={10} height={96} fill={STRUCTURE} />

      {/* Isolant des murs, par l'intérieur : il s'arrête avant le plancher */}
      <rect x={66} y={96} width={7} height={78} fill={ISOLANT} />
      <rect x={247} y={96} width={7} height={20} fill={ISOLANT} />
      <rect x={247} y={154} width={7} height={20} fill={ISOLANT} />

      {/* Fenêtre */}
      <rect x={247} y={116} width={17} height={38} fill={VITRAGE} stroke={AIR} strokeWidth={1.5} />

      {/* Plancher bas, sans isolant à la jonction avec le mur */}
      <rect x={56} y={182} width={208} height={10} fill={STRUCTURE} />

      {/* 1. Flux de chaleur à travers le mur, du chaud vers le froid */}
      <line x1={110} y1={128} x2={26} y2={128} stroke={CHALEUR} strokeWidth={3} markerEnd={`url(#${chaleur})`} />
      <Repere x={22} y={108} n={1} />

      {/* 2. Air froid qui entre autour de la fenêtre */}
      <line x1={306} y1={110} x2={236} y2={118} stroke={AIR} strokeWidth={2} strokeDasharray="4 3" markerEnd={`url(#${air})`} />
      <line x1={306} y1={162} x2={236} y2={152} stroke={AIR} strokeWidth={2} strokeDasharray="4 3" markerEnd={`url(#${air})`} />
      <Repere x={300} y={136} n={2} />

      {/* 3. Pont thermique : la chaleur passe par la jonction mur / plancher */}
      <line x1={84} y1={176} x2={28} y2={200} stroke={CHALEUR} strokeWidth={3} markerEnd={`url(#${chaleur})`} />
      <Repere x={22} y={176} n={3} />
    </svg>
  );
}
