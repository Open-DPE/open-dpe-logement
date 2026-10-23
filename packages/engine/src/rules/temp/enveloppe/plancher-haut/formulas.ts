import { abaques } from "@open-dpe-logement/engine-abaques";
import * as models from "@open-dpe-logement/schemas";
import type * as climat from "../../../climat/formulas.js";
import type * as chauffage from "../../../chauffage/formulas.js";
import type * as paroi from "../paroi/formulas.js";
import { ValeurForfaitaireError } from "../../errors.js";

/**
 * @formule enveloppe.plancher_haut.dp
 * @returns Déperditions thermiques du plancher haut en W/K
 */
export function calcule_dp(props: {
	sdep: ReturnType<typeof paroi.calcule_sdep>;
	b: paroi.b;
	u: ReturnType<typeof calcule_u>;
}): number {
	const { sdep, b, u } = props;
	return sdep * b * u;
}

/**
 * @formule enveloppe.plancher_haut.isolation_aiu
 * @param props.isolation : État d'isolation saisi du plancher haut donnant sur un local non chauffé
 * @param props.annee_construction : Année de construction du bâtiment
 * @returns État d'isolation de plancher haut donnant sur un local non chauffé
 */
export function calcule_isolation_aiu(props: {
	isolation: boolean | null;
	annee_construction: number;
}): boolean {
	return props.isolation ?? props.annee_construction > 1974;
}

/**
 * @formule enveloppe.plancher_haut.u
 * @props props.u_saisi : Coefficient de transmission thermique du plancher haut saisi en W/m².K
 * @props props.configuration : Configuration du plancher haut
 * @props props.isolation : Etat de l'isolation du plancher haut
 * @props props.type_isolation : Type d'isolation du plancher haut
 * @props props.epaisseur_isolation : Epaisseur de l'isolation du plancher haut en mm
 * @props props.resistance_thermique_isolation : Résistance thermique de l'isolation du plancher haut en m².K/W
 * @props props.annee_isolation : Année d'isolation du plancher haut
 * @see abaques.enveloppe.plancherHaut.uph
 * @throws {ValeurForfaitaireError}
 * @returns Coefficient de transmission thermique du plancher haut en W/m².K
 */
export function calcule_u(props: {
	u_saisi: number | null;
	zone_climatique: ReturnType<typeof climat.calcule_zone_climatique>;
	effet_joule: ReturnType<typeof chauffage.calcule_effet_joule>;
	configuration: models.enveloppe.plancherHaut.ConfigurationPlancherHaut;
	u0: ReturnType<typeof calcule_u0>;
	isolation: boolean | null;
	type_isolation: models.enveloppe.common.TypeIsolation | null;
	epaisseur_isolation: number | null;
	resistance_thermique_isolation: number | null;
	annee_isolation: number | null;
	annee_construction: ReturnType<typeof paroi.set_annee_construction>;
}): number {
	const { u_saisi, isolation, u0 } = props;

	if (u_saisi) return u_saisi;
	if (isolation === false) return u0;
	if (isolation) {
		const { resistance_thermique_isolation, epaisseur_isolation } = props;

		if (resistance_thermique_isolation) {
			return 1 / (1 / u0 + resistance_thermique_isolation);
		} else if (epaisseur_isolation) {
			return 1 / (1 / u0 + epaisseur_isolation / 1000 / 0.04);
		}
	}

	const { annee_construction, annee_isolation } = props;
	const annee_construction_isolation =
		annee_isolation ?? (annee_construction <= 1974 ? 1976 : annee_construction);

	const abaque = abaques.enveloppe.plancherHaut.uph;
	const query = {
		zone_climatique: props.zone_climatique,
		effet_joule: props.effet_joule,
		configuration: props.configuration,
		annee_construction_isolation,
	};
	const match = abaque.search(query, abaque.load()).at(0);
	if (!match) throw new ValeurForfaitaireError(props);
	return Math.min(match.u, u0);
}

/**
 * @formule enveloppe.plancher_haut.u0
 * @props props.u0_saisi : Coefficient de transmission thermique du plancher haut nu saisi en W/m².K
 * @param props.type_plancher_haut : Type de plancher haut
 * @returns Coefficient de transmission thermique du plancher haut nu en W/m².K
 */
export function calcule_u0(props: {
	u0_saisi: number | null;
	type_plancher_haut: models.enveloppe.plancherHaut.TypePlancherHaut | null;
}): number {
	const { u0_saisi, type_plancher_haut } = props;
	if (u0_saisi) return u0_saisi;

	const TypePlancherHaut = models.enveloppe.plancherHaut.TypePlancherHaut;
	switch (type_plancher_haut) {
		case TypePlancherHaut.enum.plafond_avec_ou_sans_remplissage:
		case TypePlancherHaut.enum.plafond_entre_solives_metalliques:
			return 1.45;
		case TypePlancherHaut.enum.plafond_entre_solives_bois:
		case TypePlancherHaut.enum.bardeaux_et_remplissage:
			return 1.2;
		case TypePlancherHaut.enum.plafond_bois_sur_solives_bois:
			return 2;
		case TypePlancherHaut.enum.plafond_bois_sous_solives_bois:
			return 2.3;
		case TypePlancherHaut.enum.toiture_chaume:
			return 0.24;
		default:
			return 2.5;
	}
}

/**
 * @param props.isolation : État d'isolation saisie
 * @returns État d'isolation retenu
 */
export function set_isolation(props: {
	isolation: boolean | null;
	annee_construction: ReturnType<typeof paroi.set_annee_construction>;
}): boolean {
	if (props.isolation !== null) return props.isolation;
	return props.annee_construction > 1974;
}
