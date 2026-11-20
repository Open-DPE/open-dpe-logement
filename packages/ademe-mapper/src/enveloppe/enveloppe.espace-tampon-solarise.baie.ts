import { enveloppe } from "@open-dpe-logement/schemas";
import type { Context, Ets, BaieEts } from "../context.js";
import { createReference } from "../utils.js";

type Input = { value: BaieEts; ctx: Context & { ets: Ets } };

export const mapBaie = ({
	value,
	ctx,
}: Input): enveloppe.localNonChauffe.baie.BaieSchema => {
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
		case enveloppe.paroi.enums.typeVitrage.brique_verre:
		case enveloppe.paroi.enums.typeVitrage.polycarbonate:
			return { ...base, type_vitrage };
		default:
			return {
				...base,
				type_vitrage,
				materiau_menuiserie: mapMateriauMenuiserie({ value, ctx }),
			};
	}
};

const mapPosition = (
	value: BaieEts,
): enveloppe.localNonChauffe.baie.PositionSchema => {
	const orientation = mapOrientation(value);
	const position = {
		mitoyennete: enveloppe.paroi.enums.mitoyennete.exterieur,
		surface: value.donnee_entree.surface_totale_baie,
		inclinaison: mapInclinaison(value),
	};
	return orientation === enveloppe.paroi.enums.orientation.horizontale
		? { ...position, orientation, inclinaison: 0 }
		: { ...position, orientation };
};

const mapTypeVitrage = ({ ctx }: Input): enveloppe.paroi.TypeVitrage | null => {
	switch (ctx.ets.donnee_entree.tv_coef_transparence_ets_id) {
		case 1:
			return enveloppe.paroi.enums.typeVitrage.polycarbonate;
		case 2:
		case 7:
		case 12:
		case 17:
			return enveloppe.paroi.enums.typeVitrage.simple_vitrage;
		case 3:
		case 8:
		case 13:
		case 18:
			return enveloppe.paroi.enums.typeVitrage.double_vitrage;
		case 4:
		case 9:
		case 14:
		case 19:
			return enveloppe.paroi.enums.typeVitrage.double_vitrage_fe;
		case 5:
		case 10:
		case 15:
		case 20:
			return enveloppe.paroi.enums.typeVitrage.triple_vitrage;
		case 6:
		case 11:
		case 16:
		case 21:
			return enveloppe.paroi.enums.typeVitrage.triple_vitrage_fe;
		default:
			return null;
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

const mapMateriauMenuiserie = ({
	ctx,
}: Input): enveloppe.paroi.MateriauMenuiserie | null => {
	switch (ctx.ets.donnee_entree.tv_coef_transparence_ets_id) {
		case 2:
		case 3:
		case 4:
		case 5:
		case 6:
			return enveloppe.paroi.enums.materiauMenuiserie.bois;
		case 7:
		case 8:
		case 9:
		case 10:
		case 11:
			return enveloppe.paroi.enums.materiauMenuiserie.pvc;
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
			return enveloppe.paroi.enums.materiauMenuiserie.metal;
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

const mapOrientation = (value: BaieEts): enveloppe.paroi.Orientation => {
	if (isHorizontale(value))
		return enveloppe.paroi.enums.orientation.horizontale;

	switch (value.donnee_entree.enum_orientation_id) {
		case "1":
			return enveloppe.paroi.enums.orientation.sud;
		case "2":
			return enveloppe.paroi.enums.orientation.nord;
		case "3":
			return enveloppe.paroi.enums.orientation.est;
		case "4":
			return enveloppe.paroi.enums.orientation.ouest;
		case "5":
			return enveloppe.paroi.enums.orientation.horizontale;
	}
};
