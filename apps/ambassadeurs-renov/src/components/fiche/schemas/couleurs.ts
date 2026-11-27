/** Couleurs communes aux schémas des fiches. */
export const COULEURS = {
	structure: "#9ca3af",
	isolant: "#facc15",
	vitrage: "#bfdbfe",
	chaleur: "#ea580c",
	air: "#2563eb",
	soleil: "#f59e0b",
	inertie: "#57534e",
	texte: "currentColor",
} as const;

/** Couleurs officielles des étiquettes du DPE, de A à G. */
export const ETIQUETTE_ENERGIE = ["#009c6d", "#52b153", "#78bd76", "#f4e70f", "#f0b40f", "#eb8235", "#d7221f"] as const;
export const ETIQUETTE_CLIMAT = ["#a4dbf8", "#8cb4d3", "#7792b1", "#606f8f", "#4a4d6e", "#373350", "#281b35"] as const;
