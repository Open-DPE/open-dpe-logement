import * as models from "@open-dpe-logement/schemas";

export type PlancherHautInput = {
	type_plancher_haut: models.enveloppe.plancherHaut.TypePlancherHaut | null;
	configuration: models.enveloppe.plancherHaut.ConfigurationPlancherHaut;
	isolation: boolean | null;
	type_isolation: models.enveloppe.common.TypeIsolation | null;
	epaisseur_isolation: number | null;
	resistance_thermique_isolation: number | null;
	annee_isolation: number | null;
	annee_construction: number;
	u0_saisi: number | null;
	u_saisi: number | null;
};

export function create_input(props: {
	diagnostic: models.diagnostic.Diagnostic;
	plancher: models.enveloppe.plancherHaut.PlancherHaut;
}): PlancherHautInput {
	const { diagnostic, plancher } = props;
	return {
		type_plancher_haut: plancher.type,
		configuration: plancher.configuration,
		isolation: plancher.isolation.etat,
		type_isolation: plancher.isolation.type,
		epaisseur_isolation: plancher.isolation.epaisseur,
		resistance_thermique_isolation: plancher.isolation.resistance_thermique,
		annee_isolation: plancher.isolation.annee_installation,
		annee_construction:
			plancher.annee_construction ??
			plancher.annee_renovation ??
			diagnostic.batiment.annee_construction,
		u0_saisi: plancher.u0,
		u_saisi: plancher.u,
	};
}
