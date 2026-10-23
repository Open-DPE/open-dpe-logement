import type {
	Niveau,
	NiveauPerformance,
} from "../../src/enveloppe/niveau/types.js";

export const NIVEAU_ID = "00000000-0000-4000-8000-000000000001";

export const NIVEAU: Niveau = {
	id: NIVEAU_ID,
	description: "Rez-de-chaussée",
	surface: 100,
	inertie_paroi_verticale: "lourde",
	inertie_plancher_bas: "lourde",
	inertie_plancher_haut: null,
};

export const withPerformance = (value: Niveau): NiveauPerformance => ({
	...value,
	data: { inertie: "lourde" },
});
