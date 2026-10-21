import type {
	Emetteur,
	EmetteurPerformance,
} from "../../src/chauffage/emetteur/types.js";

/** Identifiants des émetteurs de chauffage (suffixe ...0001xx). */
export const EMETTEUR_IDS = {
	radiateur: "c4a0f000-0000-4000-8000-000000000101",
} as const;

export const EMETTEUR: Emetteur = {
	id: EMETTEUR_IDS.radiateur,
	description: "Radiateurs à eau chaude",
	type: "radiateur",
	temperature_distribution: "basse",
	robinet_thermostatique: true,
	annee_installation: 2015,
};

export const withPerformance = (value: Emetteur): EmetteurPerformance => ({
	...value,
	data: {
		delta_pem: 0.5,
		fcot: 1,
		dtheta_dim: 20,
	},
});
