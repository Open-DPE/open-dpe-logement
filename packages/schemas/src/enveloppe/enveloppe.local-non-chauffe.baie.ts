import * as z from "zod";
import { description, inclinaison } from "../utils.js";

import {
	Mitoyennete,
	Orientation,
	TypeVitrage,
	MateriauMenuiserie,
} from "./enveloppe.paroi.js";

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	mitoyennete: Mitoyennete,
	orientation: Orientation,
	inclinaison,
});

const PositionSchema = z.discriminatedUnion("orientation", [
	_PositionSchema.extend({
		inclinaison: inclinaison.min(1),
		orientation: Orientation.exclude([Orientation.enum.horizontale]),
	}),
	_PositionSchema.extend({
		inclinaison: z.literal(0),
		orientation: Orientation.extract([Orientation.enum.horizontale]),
	}),
]);

const _BaieSchema = z.object({
	description,
	type_vitrage: TypeVitrage.nullable(),
	materiau_menuiserie: MateriauMenuiserie.nullable(),
	rupteur_pont_thermique: z
		.boolean()
		.nullable()
		.meta({ title: "Présence d'un rupteur de pont thermique" }),
	position: PositionSchema.meta({ title: "Position" }),
});

const BriqueVerreSchema = _BaieSchema
	.omit({ materiau_menuiserie: true })
	.extend({
		type_vitrage: TypeVitrage.extract([TypeVitrage.enum.brique_verre]),
	});

const PolycarbonateSchema = _BaieSchema
	.omit({ materiau_menuiserie: true })
	.extend({
		type_vitrage: TypeVitrage.extract([TypeVitrage.enum.polycarbonate]),
	});

const AutresSchema = _BaieSchema.extend({
	type_vitrage: TypeVitrage.extract([
		TypeVitrage.enum.simple_vitrage,
		TypeVitrage.enum.double_vitrage,
		TypeVitrage.enum.double_vitrage_fe,
		TypeVitrage.enum.triple_vitrage,
		TypeVitrage.enum.triple_vitrage_fe,
	]).nullable(),
});

export const BaieSchema = z
	.discriminatedUnion("type_vitrage", [
		BriqueVerreSchema,
		PolycarbonateSchema,
		AutresSchema,
	])
	.meta({ title: "Baie" });

export type Baie = z.infer<typeof BaieSchema>;
export type BriqueVerre = z.infer<typeof BriqueVerreSchema>;
export type Polycarbonate = z.infer<typeof PolycarbonateSchema>;
export type Autres = z.infer<typeof AutresSchema>;

export const isBriqueVerre = (value: Baie): value is BriqueVerre => {
	return value.type_vitrage === TypeVitrage.enum.brique_verre;
};

export const isPolycarbonate = (value: Baie): value is Polycarbonate => {
	return value.type_vitrage === TypeVitrage.enum.polycarbonate;
};

export const isAutres = (value: Baie): value is Autres => {
	return !isBriqueVerre(value) && !isPolycarbonate(value);
};
