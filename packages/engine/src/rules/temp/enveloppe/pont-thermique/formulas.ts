import { abaques } from "@open-dpe-logement/engine-abaques";
import * as models from "@open-dpe-logement/schemas";
import { ValeurForfaitaireError } from "../../errors.js";
import { type PontThermiqueInput } from "./input.js";

/**
 * @formule enveloppe.pont_thermique.pt
 * @returns Valeur du pont thermique en W/(m.K)
 */
export function calcule_pt(
	props: Pick<
		PontThermiqueInput,
		"type_liaison" | "l" | "pont_thermique_partiel"
	> & {
		kpt: ReturnType<typeof calcule_kpt>;
	},
): number {
	const { type_liaison, kpt, l, pont_thermique_partiel } = props;
	const c = pont_thermique_partiel ? 0.5 : 1;

	const enums = models.enveloppe.pontThermique.TypeLiaison.enum;

	switch (type_liaison) {
		case enums.refend_mur:
			return c * l * kpt;
		case enums.plancher_intermediaire_mur:
			return c * l * kpt;
		default:
			return l * kpt;
	}
}

/**
 * @formule enveloppe.pont_thermique.kpt
 * @see abaques.enveloppe.pontThermique.kpt
 * @throws ValeurForfaitaireError
 * @returns Valeur du pont thermique en W/(m.K)
 */
export function calcule_kpt(
	props: Pick<
		PontThermiqueInput,
		| "type_liaison"
		| "kpt_saisi"
		| "type_liaison"
		| "isolation_mur"
		| "type_isolation_mur"
		| "isolation_plancher"
		| "type_isolation_plancher"
		| "type_pose_menuiserie"
		| "presence_retour_isolation"
		| "largeur_dormant"
	>,
): number {
	const { kpt_saisi } = props;
	if (kpt_saisi) return kpt_saisi;
	const abaque = abaques.enveloppe.pontThermique.kpt;
	const match = abaque.search(props, abaque.load()).at(0);
	if (!match) throw new ValeurForfaitaireError(props);
	return match.kpt;
}
