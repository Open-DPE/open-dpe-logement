import type { Context, PlancherBas } from "../context.js";
import {
	mapPositionParoi,
	mapInertieParoi,
	mapIsolationParoi,
	mapReferenceParoi,
} from "./enveloppe.paroi.js";

import {
	Mitoyennete,
	TypeParoi,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

import {
	type PlancherBasDto,
	TypePlancherBas,
} from "@open-dpe-logement/schemas/enveloppe/plancher-bas";

type Input = { value: PlancherBas; ctx: Context };
const kind = TypeParoi.plancher_bas;

export const mapPlancherBas = ({ value, ctx }: Input): PlancherBasDto => ({
	reference: mapReferenceParoi({ value, ctx, kind }),
	description: value.donnee_entree.description ?? "Non renseigné",
	type: mapType(value),
	u: value.donnee_entree.upb_saisi || null,
	u0: value.donnee_entree.upb0_saisi || null,
	inertie: mapInertieParoi(value),
	annee_construction: null,
	annee_renovation: null,
	position: mapPosition({ value, ctx }),
	isolation: mapIsolationParoi({ value, ctx, kind }),
});

const mapPosition = ({ value, ctx }: Input): PlancherBasDto["position"] => {
	const position = {
		...mapPositionParoi({ value, ctx, kind }),
		surface: value.donnee_entree.surface_paroi_opaque,
	};
	switch (position.mitoyennete) {
		case Mitoyennete.vide_sanitaire:
		case Mitoyennete.terre_plein:
		case Mitoyennete.sous_sol_non_chauffe:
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
		case Mitoyennete.local_non_chauffe:
			return position;
		default:
			return {
				...position,
				mitoyennete: position.mitoyennete,
				reference_local_non_chauffe: null,
			};
	}
};

const mapType = (value: PlancherBas): TypePlancherBas | null => {
	switch (value.donnee_entree.enum_type_plancher_bas_id) {
		case "1":
		case "13":
			return null;
		case "2":
			return TypePlancherBas.plancher_avec_ou_sans_remplissage;
		case "3":
			return TypePlancherBas.plancher_entre_solives_metalliques;
		case "4":
			return TypePlancherBas.plancher_entre_solives_bois;
		case "5":
			return TypePlancherBas.plancher_bois_sur_solives_metalliques;
		case "6":
			return TypePlancherBas.bardeaux_et_remplissage;
		case "7":
			return TypePlancherBas.voutains_sur_solives_metalliques;
		case "8":
			return TypePlancherBas.voutains_briques_ou_moellons;
		case "9":
			return TypePlancherBas.dalle_beton;
		case "10":
			return TypePlancherBas.plancher_bois_sur_solives_bois;
		case "11":
			return TypePlancherBas.plancher_lourd_type_entrevous_terre_cuite_ou_poutrelles_beton;
		case "12":
			return TypePlancherBas.plancher_entrevous_isolant;
	}
};
