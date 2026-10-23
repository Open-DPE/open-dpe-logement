import * as models from "@open-dpe-logement/schemas";

export type InstallationInput = {
	type_batiment: models.batiment.TypeBatiment;
	surface_installation: number;
	surface_installations: number;
	nombre_systemes: number;
	reseau_collectif: boolean;
	solaire:
		| {
				presence_solaire: true;
				fecs_saisi: number | null;
				usage_solaire: models.ecs.installation.UsageSolaire;
				anciennete_solaire: ReturnType<typeof set_anciennete_solaire>;
		  }
		| {
				presence_solaire: false;
				fecs_saisi: number | null;
				usage_solaire: null;
				anciennete_solaire: null;
		  };
};

export function create_input(props: {
	installation: models.ecs.installation.Installation;
	diagnostic: models.diagnostic.Diagnostic;
}): InstallationInput {
	const { installation, diagnostic } = props;
	const value: InstallationInput = {
		type_batiment: diagnostic.batiment.type,
		surface_installation: installation.surface,
		surface_installations: diagnostic.ecs.installations.reduce(
			(acc, val) => acc + val.surface,
			0,
		),
		nombre_systemes: installation.systemes.length,
		reseau_collectif: installation.installation_collective,
		solaire: {
			presence_solaire: false,
			fecs_saisi: null,
			usage_solaire: null,
			anciennete_solaire: null,
		},
	};

	if (installation.solaire_thermique) {
		value.solaire.presence_solaire = true;
		value.solaire.fecs_saisi = installation.solaire_thermique.fecs;
		value.solaire.usage_solaire = installation.solaire_thermique.usage;
		value.solaire.anciennete_solaire = set_anciennete_solaire({
			annee_reference: new Date(diagnostic.date_etablissement).getFullYear(),
			annee_installation: installation.solaire_thermique.annee_installation,
			annee_construction_batiment: diagnostic.batiment.annee_construction,
		});
	}
	return value;
}

export function set_anciennete_solaire(props: {
	annee_reference: number;
	annee_installation: number | null;
	annee_construction_batiment: number;
}): number {
	return (
		props.annee_reference -
		(props.annee_installation ?? props.annee_construction_batiment)
	);
}
