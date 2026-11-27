/** Repère numéroté d'un schéma, renvoyant à sa légende. */
export function Repere({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={9} fill="var(--primary)" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">
        {n}
      </text>
    </g>
  );
}

/**
 * Pointe de flèche à référencer par `markerEnd="url(#id)"`. Taille fixe en
 * unités du schéma (`userSpaceOnUse`) : par défaut, une pointe grandit avec
 * l'épaisseur du trait et masquerait les libellés.
 */
export function Fleche({ id, couleur }: { id: string; couleur: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={10} markerHeight={10} markerUnits="userSpaceOnUse" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill={couleur} />
    </marker>
  );
}
