import * as z from "zod";
import { reference, description, inclinaison } from "../common/common.js";

import {
	Mitoyennete,
	Orientation,
	TypeVitrage,
	MateriauMenuiserie,
} from "./enveloppe.paroi.common.js";

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	mitoyennete: z.enum(Mitoyennete).meta({ title: "Mitoyenneté" }),
	orientation: z.enum(Orientation).meta({ title: "Orientation" }),
	inclinaison,
});

const PositionSchema = z.discriminatedUnion("orientation", [
	_PositionSchema.extend({
		inclinaison: inclinaison.min(1),
		orientation: _PositionSchema.shape.orientation.exclude([
			Orientation.horizontale,
		]),
	}),
	_PositionSchema.extend({
		inclinaison: z.literal(0),
		orientation: _PositionSchema.shape.orientation.extract([
			Orientation.horizontale,
		]),
	}),
]);

export type PositionSchema = z.infer<typeof PositionSchema>;
export type Position = PositionSchema;

const _BaieSchema = z.object({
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
	position: PositionSchema.meta({ title: "Position" }),
});

const BriqueVerreSchema = _BaieSchema
	.omit({ materiau_menuiserie: true })
	.extend({
		type_vitrage: _BaieSchema.shape.type_vitrage.extract([
			TypeVitrage.brique_verre,
		]),
	});

export type BriqueVerreSchema = z.infer<typeof BriqueVerreSchema>;
export type BriqueVerre = BriqueVerreSchema;

const PolycarbonateSchema = _BaieSchema
	.omit({ materiau_menuiserie: true })
	.extend({
		type_vitrage: _BaieSchema.shape.type_vitrage.extract([
			TypeVitrage.polycarbonate,
		]),
	});

export type PolycarbonateSchema = z.infer<typeof PolycarbonateSchema>;
export type Polycarbonate = PolycarbonateSchema;

const AutreBaieSchema = _BaieSchema.extend({
	type_vitrage: _BaieSchema.shape.type_vitrage.extract([
		TypeVitrage.simple_vitrage,
		TypeVitrage.double_vitrage,
		TypeVitrage.double_vitrage_fe,
		TypeVitrage.triple_vitrage,
		TypeVitrage.triple_vitrage_fe,
	]),
});

export type AutreBaieSchema = z.infer<typeof AutreBaieSchema>;
export type AutreBaie = AutreBaieSchema;

export const BaieSchema = z
	.discriminatedUnion("type_vitrage", [
		BriqueVerreSchema,
		PolycarbonateSchema,
		AutreBaieSchema,
	])
	.meta({ title: "Baie" });

export type BaieSchema = z.infer<typeof BaieSchema>;
export type Baie = BaieSchema;

export const isBriqueVerre = (value: Baie): value is BriqueVerre => {
	return value.type_vitrage === TypeVitrage.brique_verre;
};

export const isPolycarbonate = (value: Baie): value is Polycarbonate => {
	return value.type_vitrage === TypeVitrage.polycarbonate;
};

export const isAutreBaie = (value: Baie): value is AutreBaie => {
	return !isBriqueVerre(value) && !isPolycarbonate(value);
};
