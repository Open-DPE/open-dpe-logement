import { enveloppe } from "@open-dpe-logement/schemas";
import type { Paroi } from "../types.js";

type Props = {
	paroi: Paroi;
};

/**
 * Les cas explicites (local non accessible, adjacences hors local non chauffé)
 * priment sur `reference_lnc` : certains XML renseignent une référence de
 * local pour une paroi donnant sur un local non accessible (corpus réel).
 */
export function mapMitoyennete(props: Props): enveloppe.common.Mitoyennete {
	switch (props.paroi.donnee_entree.enum_cfg_isolation_lnc_id) {
		case "1":
			return enveloppe.common.Mitoyennete.enum.local_non_accessible;
	}
	switch (props.paroi.donnee_entree.enum_type_adjacence_id) {
		case "1":
			return enveloppe.common.Mitoyennete.enum.exterieur;
		case "2":
			return enveloppe.common.Mitoyennete.enum.enterre;
		case "3":
			return enveloppe.common.Mitoyennete.enum.vide_sanitaire;
		case "4":
			return enveloppe.common.Mitoyennete.enum.local_non_residentiel;
		case "5":
			return enveloppe.common.Mitoyennete.enum.enterre;
		case "6":
			return enveloppe.common.Mitoyennete.enum.sous_sol_non_chauffe;
		case "7":
			return enveloppe.common.Mitoyennete.enum.local_non_accessible;
		case "20":
			return enveloppe.common.Mitoyennete.enum.local_non_residentiel;
		case "22":
			return enveloppe.common.Mitoyennete.enum.local_residentiel;
		default:
			return enveloppe.common.Mitoyennete.enum.local_non_chauffe;
	}
}
