import * as models from "@open-dpe-logement/schemas";

export type InstallationInput = {
	type_batiment: models.batiment.TypeBatiment;
	surface_installation: number;
	surface_installations: number;
	installation_collective: boolean | null;
	type_ventilation: ReturnType<typeof set_type_ventilation>;
	presence_echangeur_thermique: ReturnType<
		typeof set_presence_echangeur_thermique
	>;
	annee_installation: ReturnType<typeof set_annee_installation>;
};

export function create_input(props: {
	installation: models.ventilation.installation.Installation;
	diagnostic: models.diagnostic.Diagnostic;
}): InstallationInput {
	const { installation, diagnostic } = props;
	return {
		type_batiment: diagnostic.batiment.type,
		surface_installation: installation.surface,
		surface_installations: diagnostic.ventilation.installations.reduce(
			(sum, inst) => sum + inst.surface,
			0,
		),
		installation_collective: installation.installation_collective,
		type_ventilation: set_type_ventilation({
			type_ventilation: installation.type,
		}),
		presence_echangeur_thermique: set_presence_echangeur_thermique({
			presence_echangeur_thermique: installation.presence_echangeur_thermique,
		}),
		annee_installation: set_annee_installation({
			annee_installation: installation.annee_installation,
			annee_construction_batiment: diagnostic.batiment.annee_construction,
		}),
	};
}

/**
 * @returns Type de ventilation retenu
 */
export function set_type_ventilation(props: {
	type_ventilation: models.ventilation.installation.TypeVentilation | null;
}): models.ventilation.installation.TypeVentilation {
	const { type_ventilation } = props;
	return (
		type_ventilation ??
		models.ventilation.installation.TypeVentilation.enum
			.ventilation_ouverture_fenetres
	);
}

/**
 * @returns Année d'installation du système de ventilation retenue
 */
export function set_annee_installation(props: {
	annee_installation: number | null;
	annee_construction_batiment: number;
}): number {
	const { annee_installation, annee_construction_batiment } = props;
	return annee_installation ?? annee_construction_batiment;
}

/**
 * @returns Présence d'un échangeur thermique retenue
 */
export function set_presence_echangeur_thermique(props: {
	presence_echangeur_thermique: boolean | null;
}): boolean {
	const { presence_echangeur_thermique } = props;
	return presence_echangeur_thermique ?? false;
}
