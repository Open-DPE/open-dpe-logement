import { useId } from "react";
import { COULEURS } from "./couleurs";
import { Fleche, Repere } from "./repere";

const USAGES = ["Chauffage", "Eau chaude", "Refroidissement", "Éclairage", "Auxiliaires"];

function Boite({ x, titre, sousTitre }: { x: number; titre: string[]; sousTitre: string[] }) {
  return (
    <g>
      <rect x={x} y={46} width={84} height={70} rx={8} fill="var(--primary)" opacity={0.08} stroke="var(--primary)" strokeWidth={1.5} />
      {titre.map((ligne, i) => (
        <text key={ligne} x={x + 42} y={68 + i * 13} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--primary)">
          {ligne}
        </text>
      ))}
      {sousTitre.map((ligne, i) => (
        <text key={ligne} x={x + 42} y={98 + i * 11} textAnchor="middle" fontSize={8.5} fill="currentColor">
          {ligne}
        </text>
      ))}
    </g>
  );
}

/**
 * Le chemin de l'énergie : énergie primaire prélevée dans la nature, pertes de
 * production et de transport, énergie finale livrée au compteur, répartie
 * entre les 5 usages du DPE.
 *
 * Redessiné d'après la fiche mémo FEEBAT M0.1.2.
 */
export function SchemaEnergies() {
  const id = useId();
  const fleche = `${id}-fleche`;
  const perte = `${id}-perte`;

  return (
    <svg
      viewBox="0 0 320 190"
      role="img"
      aria-labelledby={`${id}-titre ${id}-desc`}
      className="w-full h-auto max-w-[420px] mx-auto"
    >
      <title id={`${id}-titre`}>De l'énergie primaire aux 5 usages</title>
      <desc id={`${id}-desc`}>
        L'énergie primaire est prélevée dans la nature. Une partie est perdue lors de la production et du
        transport. L'énergie finale arrive au compteur du logement et se répartit entre chauffage, eau
        chaude, refroidissement, éclairage et auxiliaires.
      </desc>

      <defs>
        <Fleche id={fleche} couleur="var(--primary)" />
        <Fleche id={perte} couleur={COULEURS.chaleur} />
      </defs>

      {/* 1. Énergie primaire */}
      <Repere x={14} y={30} n={1} />
      <Boite x={6} titre={["Énergie", "primaire"]} sousTitre={["centrale, gisement,", "forêt…"]} />

      {/* Pertes de production et de transport */}
      <line x1={48} y1={118} x2={48} y2={150} stroke={COULEURS.chaleur} strokeWidth={2.5} markerEnd={`url(#${perte})`} />
      <text x={56} y={146} fontSize={8.5} fill={COULEURS.chaleur}>pertes de production</text>
      <text x={56} y={157} fontSize={8.5} fill={COULEURS.chaleur}>et de transport</text>

      <line x1={92} y1={81} x2={114} y2={81} stroke="var(--primary)" strokeWidth={2} markerEnd={`url(#${fleche})`} />

      {/* 2. Énergie finale */}
      <Repere x={126} y={30} n={2} />
      <Boite x={118} titre={["Énergie", "finale"]} sousTitre={["au compteur,", "sur la facture"]} />

      <line x1={204} y1={81} x2={226} y2={81} stroke="var(--primary)" strokeWidth={2} markerEnd={`url(#${fleche})`} />

      {/* 3. Les 5 usages */}
      <Repere x={238} y={30} n={3} />
      {USAGES.map((usage, i) => (
        <g key={usage}>
          <circle cx={238} cy={54 + i * 15} r={3} fill="var(--primary)" />
          <text x={245} y={57 + i * 15} fontSize={9.5} fill="currentColor">{usage}</text>
        </g>
      ))}

      {/* Coefficients de conversion du DPE */}
      <text x={160} y={180} textAnchor="middle" fontSize={9} fill="currentColor">
        Électricité : 1 kWh final = 1,9 kWh primaire · Autres énergies : 1 = 1
      </text>
    </svg>
  );
}
