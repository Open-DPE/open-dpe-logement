import * as z from "zod";
import { parseSchema } from "../utils.js";
import { reference, description, inclinaison } from "../common/common.js";

import {
	Mitoyennete,
	Orientation,
	TypeVitrage,
	MateriauMenuiserie,
} from "./enveloppe.paroi.common.js";

const PositionBaseDto = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	mitoyennete: z.enum(Mitoyennete).meta({ title: "Mitoyenneté" }),
	orientation: z.enum(Orientation).meta({ title: "Orientation" }),
	inclinaison,
});

const PositionDto = z.discriminatedUnion("orientation", [
	PositionBaseDto.extend({
		inclinaison: inclinaison.min(1),
		orientation: PositionBaseDto.shape.orientation.exclude([
			Orientation.horizontale,
		]),
	}),
	PositionBaseDto.extend({
		inclinaison: z.literal(0),
		orientation: PositionBaseDto.shape.orientation.extract([
			Orientation.horizontale,
		]),
	}),
]);

export type PositionDto = z.infer<typeof PositionDto>;
export type Position = PositionDto;

const BaieBaseDto = z.object({
	reference,
	description,
	type_vitrage: z.enum(TypeVitrage).meta({ title: "Type de vitrage" }),
	materiau_menuiserie: z
		.enum(MateriauMenuiserie)
		.nullable()
		.meta({ title: "Matériau de menuiserie" }),
	rupteur_pont_thermique: z
		.boolean()
		.nullable()
		.meta({ title: "Présence d'un rupteur de pont thermique" }),
	position: PositionDto.meta({ title: "Position" }),
});

const BriqueVerreDto = BaieBaseDto.omit({ materiau_menuiserie: true }).extend({
	type_vitrage: BaieBaseDto.shape.type_vitrage.extract([
		TypeVitrage.brique_verre,
	]),
});

export type BriqueVerreDto = z.infer<typeof BriqueVerreDto>;
export type BriqueVerre = BriqueVerreDto;

const PolycarbonateDto = BaieBaseDto.omit({ materiau_menuiserie: true }).extend(
	{
		type_vitrage: BaieBaseDto.shape.type_vitrage.extract([
			TypeVitrage.polycarbonate,
		]),
	},
);

export type PolycarbonateDto = z.infer<typeof PolycarbonateDto>;
export type Polycarbonate = PolycarbonateDto;

const AutreBaieDto = BaieBaseDto.extend({
	type_vitrage: BaieBaseDto.shape.type_vitrage.extract([
		TypeVitrage.simple_vitrage,
		TypeVitrage.double_vitrage,
		TypeVitrage.double_vitrage_fe,
		TypeVitrage.triple_vitrage,
		TypeVitrage.triple_vitrage_fe,
	]),
});

export type AutreBaieDto = z.infer<typeof AutreBaieDto>;
export type AutreBaie = AutreBaieDto;

export const BaieDto = z
	.discriminatedUnion("type_vitrage", [
		BriqueVerreDto,
		PolycarbonateDto,
		AutreBaieDto,
	])
	.meta({ title: "Baie" });

export type BaieDto = z.infer<typeof BaieDto>;
export type Baie = BaieDto;

export function isBriqueVerre(value: BaieDto): value is BriqueVerreDto;
export function isBriqueVerre(value: Baie): value is BriqueVerre;
export function isBriqueVerre(
	value: Baie | BaieDto,
): value is BriqueVerre | BriqueVerreDto {
	return value.type_vitrage === TypeVitrage.brique_verre;
}

export function isPolycarbonate(value: BaieDto): value is PolycarbonateDto;
export function isPolycarbonate(value: Baie): value is Polycarbonate;
export function isPolycarbonate(
	value: Baie | BaieDto,
): value is Polycarbonate | PolycarbonateDto {
	return value.type_vitrage === TypeVitrage.polycarbonate;
}

export function isAutreBaie(value: BaieDto): value is AutreBaieDto;
export function isAutreBaie(value: Baie): value is AutreBaie;
export function isAutreBaie(
	value: Baie | BaieDto,
): value is AutreBaie | AutreBaieDto {
	return !isBriqueVerre(value) && !isPolycarbonate(value);
}

/**
 * Valide une baie d'un local non chauffé.
 * @throws {ValidationError}
 */
export const parseBaieDto = (val: unknown): BaieDto =>
	parseSchema(val, BaieDto);
