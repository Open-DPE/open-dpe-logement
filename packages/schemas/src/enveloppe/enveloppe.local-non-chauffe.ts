import * as z from "zod";
import { checkUniqueReferences } from "../parser.js";
import { type EnumValues, parseSchema } from "../utils.js";
import { reference, description } from "../common/common.js";
import { Mitoyennete } from "./enveloppe.paroi.common.js";
import { BaieDto } from "./enveloppe.local-non-chauffe.baie.js";
import { ParoiDto } from "./enveloppe.local-non-chauffe.paroi.js";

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

const LocalNonChauffeBaseDto = z.object({
	reference,
	description,
	type: z
		.enum(TypeLocalNonChauffe)
		.meta({ title: "Type de local non chauffé" }),
	parois: z
		.array(ParoiDto)
		.superRefine(checkUniqueReferences)
		.meta({ title: "Parois" }),
	baies: z
		.array(BaieDto)
		.superRefine(checkUniqueReferences)
		.meta({ title: "Baies" }),
});

const EspaceTamponSolariseDto = LocalNonChauffeBaseDto.extend({
	type: LocalNonChauffeBaseDto.shape.type.extract([
		TypeLocalNonChauffe.espace_tampon_solarise,
	]),
	baies: LocalNonChauffeBaseDto.shape.baies.min(1),
});

const AutreLocalNonChauffeDto = LocalNonChauffeBaseDto.extend({
	type: LocalNonChauffeBaseDto.shape.type.exclude([
		TypeLocalNonChauffe.espace_tampon_solarise,
	]),
});

export const LocalNonChauffeDto = z
	.discriminatedUnion("type", [
		EspaceTamponSolariseDto,
		AutreLocalNonChauffeDto,
	])
	.superRefine((val, ctx) => {
		if (val.parois.length < 1 && val.baies.length < 1) {
			ctx.addIssue({
				code: "too_small",
				origin: "array",
				minimum: 1,
				path: [],
				message: "local non chauffé sans paroi ni baie",
			});
		}

		if (isEspaceTamponSolarise(val)) {
			const baies = val.baies.filter(
				({ position }) =>
					position.mitoyennete === Mitoyennete.exterieur &&
					position.inclinaison !== 0,
			);
			if (baies.length < 1) {
				ctx.addIssue({
					code: "too_small",
					origin: "array",
					minimum: 1,
					path: ["baies"],
					message:
						"espace tampon solarisé sans baie verticale donnant sur l'extérieur",
				});
			}
		}
	})
	.meta({
		title: "Local non chauffé",
		description:
			"Références des parois et des baies uniques. Au moins une paroi ou une baie. Espace tampon solarisé : au moins une baie verticale donnant sur l'extérieur",
	});

export type LocalNonChauffeDto = z.infer<typeof LocalNonChauffeDto>;
export type EspaceTamponSolariseDto = z.infer<typeof EspaceTamponSolariseDto>;
export type AutreLocalNonChauffeDto = z.infer<typeof AutreLocalNonChauffeDto>;

export type LocalNonChauffe = LocalNonChauffeDto;
export type EspaceTamponSolarise = EspaceTamponSolariseDto;
export type AutreLocalNonChauffe = AutreLocalNonChauffeDto;

export function isEspaceTamponSolarise(
	value: LocalNonChauffeDto,
): value is EspaceTamponSolariseDto;

export function isEspaceTamponSolarise(
	value: LocalNonChauffe,
): value is EspaceTamponSolarise;

export function isEspaceTamponSolarise(
	value: LocalNonChauffe | LocalNonChauffeDto,
): value is EspaceTamponSolarise | EspaceTamponSolariseDto {
	return value.type === TypeLocalNonChauffe.espace_tampon_solarise;
}

export function isAutreLocalNonChauffe(
	value: LocalNonChauffeDto,
): value is AutreLocalNonChauffeDto;

export function isAutreLocalNonChauffe(
	value: LocalNonChauffe,
): value is AutreLocalNonChauffe;

export function isAutreLocalNonChauffe(
	value: LocalNonChauffe | LocalNonChauffeDto,
): value is AutreLocalNonChauffe | AutreLocalNonChauffeDto {
	return value.type !== TypeLocalNonChauffe.espace_tampon_solarise;
}

// Aucune règle ne dépend du reste du diagnostic.
export const parseLocalNonChauffe = (
	val: LocalNonChauffeDto,
): LocalNonChauffe => val;

/**
 * Valide un local non chauffé.
 * @throws {ValidationError}
 */
export const parseLocalNonChauffeDto = (val: unknown): LocalNonChauffeDto =>
	parseSchema(val, LocalNonChauffeDto);
