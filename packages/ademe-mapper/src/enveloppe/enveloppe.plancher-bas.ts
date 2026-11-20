import { enveloppe } from "@open-dpe-logement/schemas";
import type { Context, PlancherBas } from "../context.js";
import {
	mapPositionParoi,
	mapIsolationParoi,
	mapReferenceParoi,
} from "./enveloppe.paroi.js";

type Input = { value: PlancherBas; ctx: Context };
const kind = "plancher-bas";

export const mapPlancherBas = ({
	value,
	ctx,
}: Input): enveloppe.plancherBas.PlancherBasSchema => ({
	reference: mapReferenceParoi({ value, ctx, kind }),
	description: value.donnee_entree.description ?? "Non renseigné",
	type: mapType(value),
	u: value.donnee_entree.upb_saisi || null,
	u0: value.donnee_entree.upb0_saisi || null,
	inertie: mapInertie(value),
	annee_construction: null,
	annee_renovation: null,
	position: mapPosition({ value, ctx }),
	isolation: mapIsolationParoi({ value, ctx, kind }),
});

const mapPosition = ({
	value,
	ctx,
}: Input): enveloppe.plancherBas.PositionSchema => {
	const position = {
		...mapPositionParoi({ value, ctx, kind }),
		surface: value.donnee_entree.surface_paroi_opaque,
	};
	switch (position.mitoyennete) {
		case enveloppe.paroi.enums.mitoyennete.vide_sanitaire:
		case enveloppe.paroi.enums.mitoyennete.terre_plein:
		case enveloppe.paroi.enums.mitoyennete.sous_sol_non_chauffe:
			return {
				...position,
				mitoyennete: position.mitoyennete,
				reference_local_non_chauffe: null,
				surface_ue:
					value.donnee_entree.surface_ue ||
					value.donnee_entree.surface_paroi_opaque,
				perimetre_ue:
					value.donnee_entree.perimetre_ue ||
					(value.donnee_entree.surface_ue
						? value.donnee_entree.surface_ue / 4
						: value.donnee_entree.surface_paroi_opaque / 4),
			};
		case enveloppe.paroi.enums.mitoyennete.local_non_chauffe:
			return position;
		default:
			return {
				...position,
				mitoyennete: position.mitoyennete,
				reference_local_non_chauffe: null,
			};
	}
};

const mapType = (
	value: PlancherBas,
): enveloppe.plancherBas.TypePlancherBas | null => {
	switch (value.donnee_entree.enum_type_plancher_bas_id) {
		case "1":
		case "13":
			return null;
		case "2":
			return enveloppe.plancherBas.enums.type.plancher_avec_ou_sans_remplissage;
		case "3":
			return enveloppe.plancherBas.enums.type
				.plancher_entre_solives_metalliques;
		case "4":
			return enveloppe.plancherBas.enums.type.plancher_entre_solives_bois;
		case "5":
			return enveloppe.plancherBas.enums.type
				.plancher_bois_sur_solives_metalliques;
		case "6":
			return enveloppe.plancherBas.enums.type.bardeaux_et_remplissage;
		case "7":
			return enveloppe.plancherBas.enums.type.voutains_sur_solives_metalliques;
		case "8":
			return enveloppe.plancherBas.enums.type.voutains_briques_ou_moellons;
		case "9":
			return enveloppe.plancherBas.enums.type.dalle_beton;
		case "10":
			return enveloppe.plancherBas.enums.type.plancher_bois_sur_solives_bois;
		case "11":
			return enveloppe.plancherBas.enums.type
				.plancher_lourd_type_entrevous_terre_cuite_ou_poutrelles_beton;
		case "12":
			return enveloppe.plancherBas.enums.type.plancher_entrevous_isolant;
	}
};

const mapInertie = (value: PlancherBas): enveloppe.paroi.Inertie | null => {
	if ("paroi_lourde" in value.donnee_entree) {
		switch (value.donnee_entree.paroi_lourde) {
			case true:
				return enveloppe.paroi.enums.inertie.lourde;
			case false:
				return enveloppe.paroi.enums.inertie.legere;
		}
	}
	return null;
};
