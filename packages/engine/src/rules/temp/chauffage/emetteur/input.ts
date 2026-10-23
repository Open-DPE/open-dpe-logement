import * as models from "@open-dpe-logement/schemas";

export type EmetteurInput = {
	type_emetteur: models.chauffage.emetteur.TypeEmetteur;
	temperature_distribution: ReturnType<typeof set_temperature_distribution>;
	annee_installation: ReturnType<typeof set_annee_installation>;
};

export function create_input(props: {
	emetteur: models.chauffage.emetteur.Emetteur;
	diagnostic: models.diagnostic.Diagnostic;
}): EmetteurInput {
	const { emetteur, diagnostic } = props;
	return {
		type_emetteur: emetteur.type,
		temperature_distribution: set_temperature_distribution({
			temperature_distribution: emetteur.temperature_distribution,
		}),
		annee_installation: set_annee_installation({
			annee_installation: emetteur.annee_installation,
			annee_construction_batiment: diagnostic.batiment.annee_construction,
		}),
	};
}

/**
 * @returns Température de distribution de l'émetteur de chauffage retenue
 */
export function set_temperature_distribution(props: {
	temperature_distribution: models.chauffage.emetteur.TemperatureDistribution | null;
}): models.chauffage.emetteur.TemperatureDistribution {
	const { temperature_distribution } = props;
	return (
		temperature_distribution ??
		models.chauffage.emetteur.TemperatureDistribution.enum.haute
	);
}

/**
 * @returns Année d'installation de l'émetteur de chauffage retenue
 */
export function set_annee_installation(props: {
	annee_installation: number | null;
	annee_construction_batiment: number;
}): number {
	const { annee_installation, annee_construction_batiment } = props;
	return annee_installation ?? annee_construction_batiment;
}
