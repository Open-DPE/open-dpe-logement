import { useId } from "react";
import { COULEURS } from "./couleurs";
import { Fleche, Repere } from "./repere";

const { structure: STRUCTURE, isolant: ISOLANT, vitrage: VITRAGE, chaleur: CHALEUR, soleil: SOLEIL, inertie: INERTIE } = COULEURS;

/**
 * L'enveloppe en été : (1) une isolation continue qui freine les échanges de
 * chaleur, (2) une protection solaire qui bloque les rayons avant la vitre,
 * (3) un mur lourd qui stocke la chaleur et la restitue lentement.
 *
 * Redessiné d'après les fiches mémo FEEBAT M1.3.1 et M1.3.4.
 */
export function SchemaEnveloppe() {
  const id = useId();
  const rayon = `${id}-rayon`;

  return (
    <svg
      viewBox="0 0 320 220"
      role="img"
      aria-labelledby={`${id}-titre ${id}-desc`}
      className="w-full h-auto max-w-[420px] mx-auto"
    >
      <title id={`${id}-titre`}>Une enveloppe performante, été comme hiver</title>
      <desc id={`${id}-desc`}>
        Coupe d'une maison en été. L'isolant entoure la toiture et les murs sans interruption (repère 1). Un
        volet extérieur arrête les rayons du soleil avant la fenêtre (repère 2). Un mur intérieur en
        matériau lourd stocke la chaleur de la journée et la restitue la nuit (repère 3).
      </desc>

      <defs>
        <Fleche id={rayon} couleur={SOLEIL} />
      </defs>

      {/* Soleil d'été, haut dans le ciel */}
      <circle cx={292} cy={26} r={14} fill={SOLEIL} />
      <line x1={276} y1={42} x2={246} y2={108} stroke={SOLEIL} strokeWidth={2.5} markerEnd={`url(#${rayon})`} />
      <line x1={286} y1={46} x2={268} y2={86} stroke={SOLEIL} strokeWidth={2.5} markerEnd={`url(#${rayon})`} />

      {/* Sol */}
      <rect x={0} y={196} width={320} height={24} fill={STRUCTURE} opacity={0.25} />

      {/* Toiture */}
      <polyline points="30,84 140,26 250,84" fill="none" stroke={STRUCTURE} strokeWidth={6} strokeLinejoin="round" />

      {/* Murs et plancher (structure) */}
      <rect x={46} y={84} width={10} height={102} fill={STRUCTURE} />
      <rect x={224} y={84} width={10} height={102} fill={STRUCTURE} />
      <rect x={46} y={186} width={188} height={10} fill={STRUCTURE} />

      {/* 1. Isolant continu : combles, murs, plancher */}
      <rect x={56} y={84} width={168} height={9} fill={ISOLANT} />
      <rect x={56} y={93} width={7} height={86} fill={ISOLANT} />
      <rect x={217} y={93} width={7} height={36} fill={ISOLANT} />
      <rect x={217} y={163} width={7} height={16} fill={ISOLANT} />
      <rect x={56} y={179} width={168} height={7} fill={ISOLANT} />
      <Repere x={22} y={120} n={1} />
      <line x1={31} y1={120} x2={52} y2={120} stroke="var(--primary)" strokeWidth={1.5} />

      {/* Fenêtre et 2. volet extérieur fermé qui arrête les rayons */}
      <rect x={217} y={129} width={17} height={34} fill={VITRAGE} stroke={COULEURS.air} strokeWidth={1.5} />
      <rect x={236} y={125} width={6} height={42} rx={1} fill={CHALEUR} />
      <Repere x={262} y={146} n={2} />

      {/* 3. Mur de refend lourd : il stocke la chaleur */}
      <rect x={132} y={93} width={14} height={86} fill={INERTIE} />
      {[105, 120, 135, 150, 165].map((y) => (
        <line key={y} x1={132} y1={y} x2={146} y2={y + 8} stroke="#a8a29e" strokeWidth={1} />
      ))}
      <Repere x={139} y={62} n={3} />
      <line x1={139} y1={71} x2={139} y2={93} stroke="var(--primary)" strokeWidth={1.5} />

      <text x={94} y={140} textAnchor="middle" fontSize={11} fill="currentColor">Été</text>
      <text x={94} y={156} textAnchor="middle" fontSize={15} fontWeight={700} fill={COULEURS.air}>frais</text>
    </svg>
  );
}
