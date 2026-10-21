import type { Consommation } from "../../src/common/types.js";
import type {
	Generateur,
	GenerateurPerformance,
	Pac,
	Climatiseur,
	ReseauFroid,
} from "../../src/refroidissement/generateur/types.js";

export const CONSOMMATION_REFROIDISSEMENT: Consommation = {
	energie: "electricite",
	usage: "refroidissement",
	cef: 500,
	cef_enr: 0,
	cep: 1150,
	eges: 32,
};

export const PAC: Pac = {
	id: "4f0b1c2a-0000-4000-8000-000000000201",
	description: "PAC air/air",
	type: "pac_air_air",
	energie: "electricite",
	annee_installation: 2015,
	seer: 4.5,
	reseau_froid_id: null,
};

export const CLIMATISEUR: Climatiseur = {
	id: "4f0b1c2a-0000-4000-8000-000000000202",
	description: "Climatiseur gaz",
	type: "autre",
	energie: "gaz_naturel",
	annee_installation: null,
	seer: null,
	reseau_froid_id: null,
};

export const RESEAU_FROID: ReseauFroid = {
	id: "4f0b1c2a-0000-4000-8000-000000000203",
	description: "Réseau de froid urbain",
	type: "reseau_froid",
	energie: "reseau_froid",
	annee_installation: null,
	seer: null,
	reseau_froid_id: "075F",
};

export const withPerformance = (value: Generateur): GenerateurPerformance => ({
	...value,
	data: {
		eer: 4,
		rdim: 1,
		consommations: [CONSOMMATION_REFROIDISSEMENT],
	},
});
