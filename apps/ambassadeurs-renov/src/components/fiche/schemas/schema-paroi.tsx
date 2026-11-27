import { useId } from "react";
import { COULEURS } from "./couleurs";
import { Fleche, Repere } from "./repere";

const { structure: STRUCTURE, isolant: ISOLANT, chaleur: CHALEUR, air: AIR } = COULEURS;

/**
 * Coupe d'un mur isolé par l'intérieur : (1) la structure, (2) l'isolant
 * d'épaisseur e, (3) le flux de chaleur, fortement réduit par l'isolant.
 *
 * Redessiné d'après les fiches mémo FEEBAT M1.1.1 et M1.1.5.
 */
export function SchemaParoi() {
  const id = useId();
  const fleche = `${id}-fleche`;
  const cote = `${id}-cote`;

  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-labelledby={`${id}-titre ${id}-desc`}
      className="w-full h-auto max-w-[420px] mx-auto"
    >
      <title id={`${id}-titre`}>Coupe d'un mur isolé</title>
      <desc id={`${id}-desc`}>
        De l'intérieur à 19 °C vers l'extérieur à 0 °C : une plaque de plâtre, un isolant d'épaisseur e,
        puis la structure du mur et son enduit. Le flux de chaleur, large côté intérieur, devient très
        faible après l'isolant.
      </desc>

      <defs>
        <Fleche id={fleche} couleur={CHALEUR} />
        <Fleche id={cote} couleur="currentColor" />
      </defs>

      {/* Températures */}
      <text x={44} y={40} textAnchor="middle" fontSize={11} fill="currentColor">Intérieur</text>
      <text x={44} y={56} textAnchor="middle" fontSize={15} fontWeight={700} fill={CHALEUR}>19 °C</text>
      <text x={276} y={40} textAnchor="middle" fontSize={11} fill="currentColor">Extérieur</text>
      <text x={276} y={56} textAnchor="middle" fontSize={15} fontWeight={700} fill={AIR}>0 °C</text>

      {/* Couches du mur, de l'intérieur vers l'extérieur */}
      <rect x={92} y={30} width={6} height={120} fill="#e5e7eb" stroke={STRUCTURE} strokeWidth={0.5} />
      <rect x={98} y={30} width={52} height={120} fill={ISOLANT} />
      {[45, 65, 85, 105, 125].map((y) => (
        <path key={y} d={`M100,${y} q6,-6 12,0 t12,0 t12,0 t12,0`} fill="none" stroke="#ca8a04" strokeWidth={1} />
      ))}
      <rect x={150} y={30} width={50} height={120} fill={STRUCTURE} />
      {[50, 75, 100, 125].map((y) => (
        <line key={y} x1={150} y1={y} x2={200} y2={y} stroke="#f3f4f6" strokeWidth={1.5} />
      ))}
      <rect x={200} y={30} width={6} height={120} fill="#d6d3d1" />

      {/* Cote de l'épaisseur de l'isolant */}
      <line x1={99} y1={20} x2={149} y2={20} stroke="currentColor" strokeWidth={1} markerStart={`url(#${cote})`} markerEnd={`url(#${cote})`} />
      <text x={124} y={16} textAnchor="middle" fontSize={11} fontStyle="italic" fill="currentColor">e</text>

      {/* 3. Flux de chaleur : large avant l'isolant, faible après */}
      <line x1={20} y1={96} x2={96} y2={96} stroke={CHALEUR} strokeWidth={9} />
      <line x1={150} y1={96} x2={296} y2={96} stroke={CHALEUR} strokeWidth={2} markerEnd={`url(#${fleche})`} />
      <Repere x={20} y={76} n={3} />

      {/* 1. Structure, 2. Isolant */}
      <Repere x={175} y={166} n={1} />
      <line x1={175} y1={157} x2={175} y2={150} stroke="var(--primary)" strokeWidth={1.5} />
      <Repere x={124} y={166} n={2} />
      <line x1={124} y1={157} x2={124} y2={150} stroke="var(--primary)" strokeWidth={1.5} />

      <text x={160} y={194} textAnchor="middle" fontSize={10} fontWeight={700} fill="currentColor">
        R = e / λ   ·   U ≈ 1 / R totale
      </text>
    </svg>
  );
}
