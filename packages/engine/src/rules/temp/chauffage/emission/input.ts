import * as models from "@open-dpe-logement/schemas";

export type EmissionInput = {
	id: string;
	systeme_id: string;
	emetteur_id: string | null;
	type_distribution: models.chauffage.systeme.TypeDistribution | null;
	presence_robinet_thermostatique: boolean | null;
	type_emission: TypeEmissionEnum;
};

export const TYPES_EMISSION = {
	radiateur: "radiateur",
	air_souffle: "air_souffle",
	plancher_chauffant: "plancher_chauffant",
	plafond_chauffant: "plafond_chauffant",
} as const;

export type TypeEmissionEnum = keyof typeof TYPES_EMISSION;

export function create_input(props: {
	systeme: models.chauffage.systeme.Systeme;
	emetteur: models.chauffage.emetteur.Emetteur;
}): EmissionInput {}
