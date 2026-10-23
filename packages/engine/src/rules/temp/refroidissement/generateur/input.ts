import * as models from "@open-dpe-logement/schemas";

export type GenerateurInput = {
	energie_generateur: models.refroidissement.generateur.EnergieRefroidissement;
	reseau_froid_id: string | null;
	annee_installation: ReturnType<typeof set_annee_installation>;
	seer_saisi: number | null;
};

export function create_input(props: {
	generateur: models.refroidissement.generateur.Generateur;
	diagnostic: models.diagnostic.Diagnostic;
}): GenerateurInput {
	const { generateur, diagnostic } = props;

	return {
		energie_generateur: generateur.energie,
		reseau_froid_id: generateur.reseau_froid_id,
		annee_installation: set_annee_installation({
			annee_installation: generateur.annee_installation,
			annee_construction_batiment: diagnostic.batiment.annee_construction,
		}),
		seer_saisi: generateur.seer,
	};
}

/**
 * @returns Année d'installation du générateur de refroidissement retenue
 */
export function set_annee_installation(props: {
	annee_installation: number | null;
	annee_construction_batiment: number;
}): number {
	const { annee_installation, annee_construction_batiment } = props;
	return annee_installation ?? annee_construction_batiment;
}
