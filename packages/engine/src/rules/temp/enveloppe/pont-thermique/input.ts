import { diagnostic, enveloppe } from "@open-dpe-logement/schemas";

export type PontThermiqueInput = {
	type_liaison: enveloppe.pontThermique.TypeLiaison;
	kpt_saisi: number | null;
	l: number;
	pont_thermique_partiel: boolean;
	isolation_mur: boolean;
	type_isolation_mur: enveloppe.common.TypeIsolation | null;
	isolation_plancher: boolean | null;
	type_isolation_plancher: enveloppe.common.TypeIsolation | null;
	type_pose_menuiserie: enveloppe.common.TypePose | null;
	presence_retour_isolation: boolean | null;
	largeur_dormant: number | null;
};

type Props = {
	pont_thermique: enveloppe.pontThermique.PontThermique;
	diagnostic: diagnostic.Diagnostic;
};

export function create_input(props: Props): PontThermiqueInput {
	const { pont_thermique, diagnostic } = props;

	const mur = enveloppe.findMur(
		pont_thermique.liaison.mur_id,
		diagnostic.enveloppe,
	);

	const value: PontThermiqueInput = {
		type_liaison: pont_thermique.liaison.type,
		kpt_saisi: pont_thermique.kpt,
		l: pont_thermique.longueur,
		pont_thermique_partiel: pont_thermique.liaison.pont_thermique_partiel,
		isolation_mur: set_isolation_mur({
			isolation: mur.isolation.etat,
			annee_construction: diagnostic.batiment.annee_construction,
		}),
		type_isolation_mur: set_type_isolation_mur({
			type_isolation: mur.isolation.type,
		}),
		isolation_plancher: null,
		type_isolation_plancher: null,
		type_pose_menuiserie: null,
		presence_retour_isolation: null,
		largeur_dormant: null,
	};

	if (enveloppe.pontThermique.isLiaisonPlancherBasMur(pont_thermique.liaison)) {
		const plancher = enveloppe.findPlancherBas(
			pont_thermique.liaison.plancher_id,
			diagnostic.enveloppe,
		);

		value.isolation_plancher = set_isolation_plancher_bas({
			mitoyennete: plancher.position.mitoyennete,
			isolation: plancher.isolation.etat,
			annee_construction: diagnostic.batiment.annee_construction,
		});
		value.type_isolation_plancher = set_type_isolation_plancher_bas({
			type_isolation: plancher.isolation.type,
		});
	}

	if (
		enveloppe.pontThermique.isLiaisonPlancherHautMur(pont_thermique.liaison)
	) {
		const plancher = enveloppe.findPlancherHaut(
			pont_thermique.liaison.plancher_id,
			diagnostic.enveloppe,
		);

		value.isolation_plancher = set_isolation_plancher_haut({
			isolation: plancher.isolation.etat,
			annee_construction: diagnostic.batiment.annee_construction,
		});
		value.type_isolation_plancher = set_type_isolation_plancher_haut({
			type_isolation: plancher.isolation.type,
		});
	}

	if (enveloppe.pontThermique.isLiaisonBaieMur(pont_thermique.liaison)) {
		const baie = enveloppe.findBaie(
			pont_thermique.liaison.ouverture_id,
			diagnostic.enveloppe,
		);

		value.largeur_dormant = set_largeur_dormant({
			largeur_dormant: baie.menuiserie?.largeur_dormant ?? null,
		});
		value.presence_retour_isolation = set_presence_retour_isolation({
			presence_retour_isolation:
				baie.menuiserie?.presence_retour_isolation ?? null,
		});
	}

	if (enveloppe.pontThermique.isLiaisonPorteMur(pont_thermique.liaison)) {
		const porte = enveloppe.findPorte(
			pont_thermique.liaison.ouverture_id,
			diagnostic.enveloppe,
		);

		value.largeur_dormant = set_largeur_dormant({
			largeur_dormant: porte.menuiserie?.largeur_dormant ?? null,
		});
		value.presence_retour_isolation = set_presence_retour_isolation({
			presence_retour_isolation:
				porte.menuiserie?.presence_retour_isolation ?? null,
		});
	}

	return value;
}

/**
 * @returns État d'isolation du mur retenu
 */
export function set_isolation_mur(props: {
	isolation: boolean | null;
	annee_construction: number;
}): boolean {
	const { isolation, annee_construction } = props;
	if (isolation !== null) return isolation;
	return annee_construction >= 1975;
}

/**
 * @returns État d'isolation du plancher haut retenu
 */
export function set_isolation_plancher_haut(props: {
	isolation: boolean | null;
	annee_construction: number;
}): boolean {
	const { isolation, annee_construction } = props;
	if (isolation !== null) return isolation;
	return annee_construction >= 1975;
}

/**
 * @returns État d'isolation du plancher bas retenu
 */
export function set_isolation_plancher_bas(props: {
	mitoyennete: enveloppe.common.Mitoyennete;
	isolation: boolean | null;
	annee_construction: number;
}): boolean {
	const { mitoyennete, isolation, annee_construction } = props;
	if (isolation !== null) return isolation;
	return mitoyennete === enveloppe.common.Mitoyennete.enum.terre_plein
		? annee_construction >= 2001
		: annee_construction >= 1975;
}

/**
 * @returns Type d'isolation du mur retenu
 */
export function set_type_isolation_mur(props: {
	type_isolation: enveloppe.common.TypeIsolation | null;
}): enveloppe.common.TypeIsolation {
	return props.type_isolation ?? enveloppe.common.TypeIsolation.enum.iti;
}

/**
 * @returns Type d'isolation du plancher haut retenu
 */
export function set_type_isolation_plancher_haut(props: {
	type_isolation: enveloppe.common.TypeIsolation | null;
}): enveloppe.common.TypeIsolation {
	return props.type_isolation ?? enveloppe.common.TypeIsolation.enum.ite;
}

/**
 * @returns Type d'isolation du plancher bas retenu
 */
export function set_type_isolation_plancher_bas(props: {
	type_isolation: enveloppe.common.TypeIsolation | null;
}): enveloppe.common.TypeIsolation {
	return props.type_isolation ?? enveloppe.common.TypeIsolation.enum.ite;
}

/**
 * @returns Largeur du dormant retenue en mm
 */
export function set_largeur_dormant(props: {
	largeur_dormant: number | null;
}): number {
	return props.largeur_dormant ?? 50;
}

/**
 * @returns Présence d'un retour d'isolation au niveau de la menuiserie retenue
 */
export function set_presence_retour_isolation(props: {
	presence_retour_isolation: boolean | null;
}): boolean {
	return props.presence_retour_isolation ?? false;
}
