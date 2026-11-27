import type { Context, Ets, BaieEts } from "../context.js";
import { createReference } from "../utils.js";

import { type BaieDto } from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe/baie";
import {
	MateriauMenuiserie,
	Mitoyennete,
	Orientation,
	TypeVitrage,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

type Input = { value: BaieEts; ctx: Context & { ets: Ets } };

export const mapBaie = ({ value, ctx }: Input): BaieDto => {
	const base = {
		reference: createReference(
			"baie",
			value.index,
			value.donnee_entree.reference,
		),
		description: value.donnee_entree.description ?? "Non renseigné",
		rupteur_pont_thermique: mapRupteurPontThermique({ value, ctx }),
		position: mapPosition(value),
	};
	const type_vitrage = mapTypeVitrage({ value, ctx });
	switch (type_vitrage) {
		case TypeVitrage.brique_verre:
		case TypeVitrage.polycarbonate:
			return { ...base, type_vitrage };
		default:
			return {
				...base,
				type_vitrage,
				materiau_menuiserie: mapMateriauMenuiserie({ value, ctx }),
			};
	}
};

const mapPosition = (value: BaieEts): BaieDto["position"] => {
	const orientation = mapOrientation(value);
	const position = {
		mitoyennete: Mitoyennete.exterieur,
		surface: value.donnee_entree.surface_totale_baie,
		inclinaison: mapInclinaison(value),
	};
	return orientation === Orientation.horizontale
		? { ...position, orientation, inclinaison: 0 }
		: { ...position, orientation };
};

const mapTypeVitrage = ({ ctx }: Input): TypeVitrage => {
	switch (ctx.ets.donnee_entree.tv_coef_transparence_ets_id) {
		case 1:
			return TypeVitrage.polycarbonate;
		case 2:
		case 7:
		case 12:
		case 17:
			return TypeVitrage.simple_vitrage;
		case 3:
		case 8:
		case 13:
		case 18:
			return TypeVitrage.double_vitrage;
		case 4:
		case 9:
		case 14:
		case 19:
			return TypeVitrage.double_vitrage_fe;
		case 5:
		case 10:
		case 15:
		case 20:
			return TypeVitrage.triple_vitrage;
		case 6:
		case 11:
		case 16:
		case 21:
			return TypeVitrage.triple_vitrage_fe;
		default:
			return TypeVitrage.simple_vitrage;
	}
};

const mapRupteurPontThermique = ({ ctx }: Input): boolean | null => {
	switch (ctx.ets.donnee_entree.tv_coef_transparence_ets_id) {
		case 1:
		case 2:
		case 3:
		case 4:
		case 5:
		case 6:
		case 7:
		case 8:
		case 9:
		case 10:
		case 11:
			return false;
		case 12:
		case 13:
		case 14:
		case 15:
		case 16:
			return true;
		default:
			return null;
	}
};

const mapMateriauMenuiserie = ({ ctx }: Input): MateriauMenuiserie | null => {
	switch (ctx.ets.donnee_entree.tv_coef_transparence_ets_id) {
		case 2:
		case 3:
		case 4:
		case 5:
		case 6:
			return MateriauMenuiserie.bois;
		case 7:
		case 8:
		case 9:
		case 10:
		case 11:
			return MateriauMenuiserie.pvc;
		case 12:
		case 13:
		case 14:
		case 15:
		case 16:
		case 17:
		case 18:
		case 19:
		case 20:
		case 21:
			return MateriauMenuiserie.metal;
		default:
			return null;
	}
};

const isHorizontale = (value: BaieEts): boolean =>
	value.donnee_entree.enum_inclinaison_vitrage_id === "4" ||
	value.donnee_entree.enum_orientation_id === "5";

const mapInclinaison = (value: BaieEts): number => {
	if (isHorizontale(value)) return 0;
	switch (value.donnee_entree.enum_inclinaison_vitrage_id) {
		case "1":
			return 15;
		case "2":
			return 50;
		case "3":
			return 90;
		case "4":
			return 0;
	}
};

const mapOrientation = (value: BaieEts): Orientation => {
	if (isHorizontale(value)) return Orientation.horizontale;

	switch (value.donnee_entree.enum_orientation_id) {
		case "1":
			return Orientation.sud;
		case "2":
			return Orientation.nord;
		case "3":
			return Orientation.est;
		case "4":
			return Orientation.ouest;
		case "5":
			return Orientation.horizontale;
	}
};
