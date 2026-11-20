import * as z from "zod";
import type { Context } from "../context.js";
import { addIssue, ISSUE_CODES } from "../issues.js";
import type { EnumValues } from "../utils.js";
import { reference, description } from "../common/common.js";
import { Mitoyennete } from "./enveloppe.paroi.common.js";
import { BaieSchema } from "./enveloppe.local-non-chauffe.baie.js";
import { ParoiSchema } from "./enveloppe.local-non-chauffe.paroi.js";

export const TypeLocalNonChauffe = {
	garage: "garage",
	cellier: "cellier",
	espace_tampon_solarise: "espace_tampon_solarise",
	comble_fortement_ventile: "comble_fortement_ventile",
	comble_faiblement_ventile: "comble_faiblement_ventile",
	comble_tres_faiblement_ventile: "comble_tres_faiblement_ventile",
	circulation_sans_ouverture_exterieure:
		"circulation_sans_ouverture_exterieure",
	circulation_avec_ouverture_exterieure:
		"circulation_avec_ouverture_exterieure",
	circulation_avec_bouche_ou_gaine_desenfumage_ouverte:
		"circulation_avec_bouche_ou_gaine_desenfumage_ouverte",
	hall_entree_avec_fermeture_automatique:
		"hall_entree_avec_fermeture_automatique",
	hall_entree_sans_fermeture_automatique:
		"hall_entree_sans_fermeture_automatique",
	garage_collectif: "garage_collectif",
	autres: "autres",
} as const;

export type TypeLocalNonChauffe = EnumValues<typeof TypeLocalNonChauffe>;

const _LocalNonChauffe = z.object({
	reference,
	description,
	type: z
		.enum(TypeLocalNonChauffe)
		.meta({ title: "Type de local non chauffé" }),
	parois: z.array(ParoiSchema).meta({ title: "Parois" }),
	baies: z.array(BaieSchema).meta({ title: "Baies" }),
});

const EspaceTamponSolarise = _LocalNonChauffe.extend({
	type: _LocalNonChauffe.shape.type.extract([
		TypeLocalNonChauffe.espace_tampon_solarise,
	]),
	baies: _LocalNonChauffe.shape.baies.min(1),
});

const AutreLocalNonChauffe = _LocalNonChauffe.extend({
	type: _LocalNonChauffe.shape.type.exclude([
		TypeLocalNonChauffe.espace_tampon_solarise,
	]),
});

export const LocalNonChauffeSchema = z.discriminatedUnion("type", [
	EspaceTamponSolarise,
	AutreLocalNonChauffe,
]);

export type LocalNonChauffeSchema = z.infer<typeof LocalNonChauffeSchema>;
export type EspaceTamponSolariseSchema = z.infer<typeof EspaceTamponSolarise>;
export type AutreLocalNonChauffeSchema = z.infer<typeof AutreLocalNonChauffe>;

export type LocalNonChauffe = LocalNonChauffeSchema;
export type EspaceTamponSolarise = EspaceTamponSolariseSchema;
export type AutreLocalNonChauffe = AutreLocalNonChauffeSchema;

export const isEspaceTamponSolarise = (
	value: LocalNonChauffe,
): value is EspaceTamponSolarise =>
	value.type === TypeLocalNonChauffe.espace_tampon_solarise;

export const isAutreLocalNonChauffe = (
	value: LocalNonChauffe,
): value is AutreLocalNonChauffe =>
	value.type !== TypeLocalNonChauffe.espace_tampon_solarise;

/**
 * Règles :
 * - Un local non chauffé doit avoir au moins une paroi ou une baie
 * - Un espace tampon solarisé doit avoir au moins une baie donnant sur l'extérieur
 * - Un espace tampon solarisé doit avoir au moins une baie verticale donnant sur l'extérieur
 */
export const parseLocalNonChauffe = (
	val: LocalNonChauffeSchema,
	ctx: Context,
): LocalNonChauffe => {
	const { issues, path } = ctx;

	if (val.parois.length < 1 && val.baies.length < 1) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path,
			message: "Un local non chauffé doit avoir au moins une paroi ou une baie",
		});
	}

	if (isEspaceTamponSolarise(val)) {
		const baies = val.baies.filter(
			({ position }) =>
				position.mitoyennete === Mitoyennete.exterieur &&
				position.inclinaison !== 0,
		);
		if (baies.length < 1) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path,
				message:
					"Un espace tampon solarisé doit avoir au moins une baie verticale donnant sur l'extérieur",
			});
		}
	}
	return val;
};
