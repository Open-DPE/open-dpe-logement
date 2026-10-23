import { abaques } from "@open-dpe-logement/engine-abaques";
import type * as paroi from "../paroi/formulas.js";
import type { PorteInput } from "./input.js";
import { ValeurForfaitaireError } from "../../errors.js";

/**
 * @formule enveloppe.porte.dp
 * @returns Déperditions thermiques de la porte en W/K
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
 * @formule enveloppe.porte.isolation_aiu
 * @returns État d'isolation de la porte donnant sur un local non chauffé
 */
export function calcule_isolation_aiu(): boolean {
	return false;
}

/**
 * @formule enveloppe.porte.u
 * @param props.u_saisi : Coefficient de transmission thermique saisi
 * @param props.presence_sas : Indique la présence d'un sas derrière la porte
 * @see abaques.enveloppe.porte.uporte
 * @throws {ValeurForfaitaireError}
 * @returns Coefficient de transmission thermique de la porte en W/m².K
 */
export function calcule_u(
	props: Pick<
		PorteInput,
		| "u_saisi"
		| "taux_vitrage"
		| "type_vitrage"
		| "isolation"
		| "materiau"
		| "presence_sas"
	>,
): number {
	if (props.u_saisi) return props.u_saisi;
	const query = { ...props, taux_vitrage: props.taux_vitrage * 100 };
	const abaque = abaques.enveloppe.porte.uporte;
	const match = abaque.search(query, abaque.load()).at(0);
	if (!match) throw new ValeurForfaitaireError(props);
	return match.u;
}
