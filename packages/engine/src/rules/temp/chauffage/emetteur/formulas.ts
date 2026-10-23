import { chauffage } from "@open-dpe-logement/schemas";
import type { EmetteurInput } from "./input";

/**
 * @formule chauffage.emetteur.delta_pem
 * @returns Perte de charge de l'émetteur en kPa
 */
export function calcule_delta_pem(
	props: Pick<EmetteurInput, "type_emetteur">,
): number {
	const { type_emetteur } = props;
	switch (type_emetteur) {
		case chauffage.emetteur.TypeEmetteur.enum.plancher_chauffant:
		case chauffage.emetteur.TypeEmetteur.enum.plafond_chauffant:
			return 15;
		case chauffage.emetteur.TypeEmetteur.enum.radiateur_monotube:
			return 30;
		case chauffage.emetteur.TypeEmetteur.enum.radiateur_bitube:
		case chauffage.emetteur.TypeEmetteur.enum.radiateur:
			return 10;
		case chauffage.emetteur.TypeEmetteur.enum.autres:
			return 35;
	}
}

/**
 * @formule chauffage.emetteur.fcot
 * @returns Facteur de correction
 */
export function calcule_fcot(
	props: Pick<EmetteurInput, "type_emetteur">,
): number {
	const { type_emetteur } = props;
	switch (type_emetteur) {
		case chauffage.emetteur.TypeEmetteur.enum.plancher_chauffant:
			return 0.156;
		default:
			return 0.802;
	}
}

/**
 * @formule chauffage.emetteur.dtheta_dim
 * @returns Chute nominale de température de dimensionnement en °C
 */
export function calcule_dtheta_dim(
	props: Pick<EmetteurInput, "temperature_distribution">,
): number {
	const { temperature_distribution } = props;
	switch (temperature_distribution) {
		case chauffage.emetteur.TemperatureDistribution.enum.haute:
			return 15;
		default:
			return 7.5;
	}
}
