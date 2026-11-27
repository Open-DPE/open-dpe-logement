import { useId } from "react";
import { COULEURS } from "./couleurs";
import { Fleche, Repere } from "./repere";

const { chaleur: CHALEUR, air: AIR, soleil: SOLEIL } = COULEURS;

function Generateur({ y, libelle }: { y: number; libelle: string }) {
  return (
    <g>
      <rect x={122} y={y} width={76} height={44} rx={8} fill="var(--primary)" opacity={0.08} stroke="var(--primary)" strokeWidth={1.5} />
      <text x={160} y={y + 27} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--primary)">{libelle}</text>
    </g>
  );
}

/**
 * Efficacité d'un générateur : (1) une chaudière perd une partie de l'énergie
 * du combustible, (2) une pompe à chaleur produit plus de chaleur qu'elle ne
 * consomme d'électricité, en puisant des calories dans l'air extérieur.
 *
 * Redessiné d'après la fiche mémo FEEBAT M0.1.3 (efficacité énergétique).
 */
export function SchemaRendement() {
  const id = useId();
  const chaleur = `${id}-chaleur`;
  const air = `${id}-air`;
  const elec = `${id}-elec`;

  return (
    <svg
      viewBox="0 0 320 220"
      role="img"
      aria-labelledby={`${id}-titre ${id}-desc`}
      className="w-full h-auto max-w-[420px] mx-auto"
    >
      <title id={`${id}-titre`}>Rendement d'une chaudière et COP d'une pompe à chaleur</title>
      <desc id={`${id}-desc`}>
        Une chaudière reçoit 100 kWh de combustible, fournit 90 kWh de chaleur et perd 10 kWh : son
        rendement est de 90 %. Une pompe à chaleur consomme 1 kWh d'électricité, puise 2 kWh dans l'air
        extérieur et fournit 3 kWh de chaleur : son COP est de 3.
      </desc>

      <defs>
        <Fleche id={chaleur} couleur={CHALEUR} />
        <Fleche id={air} couleur={AIR} />
        <Fleche id={elec} couleur={SOLEIL} />
      </defs>

      {/* 1. Chaudière : rendement */}
      <Repere x={14} y={22} n={1} />
      <text x={28} y={26} fontSize={11} fontWeight={700} fill="currentColor">Rendement 90 %</text>
      <line x1={12} y1={70} x2={118} y2={70} stroke={CHALEUR} strokeWidth={6} markerEnd={`url(#${chaleur})`} />
      <text x={14} y={62} fontSize={9} fill="currentColor">100 kWh de gaz</text>
      <Generateur y={48} libelle="Chaudière" />
      <line x1={198} y1={70} x2={300} y2={70} stroke={CHALEUR} strokeWidth={5.4} markerEnd={`url(#${chaleur})`} />
      <text x={204} y={62} fontSize={9} fill="currentColor">90 kWh de chaleur</text>
      <line x1={160} y1={92} x2={160} y2={112} stroke="#9ca3af" strokeWidth={2} markerEnd={`url(#${air})`} />
      <text x={168} y={110} fontSize={9} fill="#6b7280">10 kWh perdus</text>

      {/* 2. Pompe à chaleur : COP */}
      <Repere x={14} y={134} n={2} />
      <text x={28} y={138} fontSize={11} fontWeight={700} fill="currentColor">COP 3</text>
      <line x1={12} y1={168} x2={118} y2={168} stroke={SOLEIL} strokeWidth={2} markerEnd={`url(#${elec})`} />
      <text x={14} y={160} fontSize={9} fill="currentColor">1 kWh d'électricité</text>
      <line x1={100} y1={204} x2={130} y2={190} stroke={AIR} strokeWidth={4} markerEnd={`url(#${air})`} />
      <text x={14} y={207} fontSize={9} fill={AIR}>2 kWh pris à l'air</text>
      <Generateur y={146} libelle="PAC" />
      <line x1={198} y1={168} x2={300} y2={168} stroke={CHALEUR} strokeWidth={6} markerEnd={`url(#${chaleur})`} />
      <text x={204} y={160} fontSize={9} fill="currentColor">3 kWh de chaleur</text>
    </svg>
  );
}
