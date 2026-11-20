import * as z from "zod";
import type { Generateur } from "./generateur.js";
import {
	TypeGenerateur,
	TypeGenerateurSchema,
	EnergieGenerateur,
	EnergieGenerateurSchema,
	Label,
	LabelSchema,
	PositionSchema,
	SignaletiqueSchema,
	GenerateurBaseSchema,
} from "./generateur.common.js";

export const RadiateurGazSchema = GenerateurBaseSchema.extend({
	type: TypeGenerateurSchema.extract([TypeGenerateur.radiateur_gaz]),
	energie: EnergieGenerateurSchema.extract([
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
	position: PositionSchema.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false).default(false),
		generateur_multi_batiment: z.literal(false).default(false),
		position_volume_chauffe: z.literal(true).default(true),
	}),
	signaletique: SignaletiqueSchema.pick({
		pn: true,
		label: true,
		rpn: true,
	}).extend({
		label: LabelSchema.extract([Label.flamme_verte]).nullable(),
	}),
}).meta({ title: "Radiateur gaz" });

export type RadiateurGazSchema = z.infer<typeof RadiateurGazSchema>;
export type RadiateurGaz = RadiateurGazSchema;

export const isRadiateurGaz = (value: Generateur): value is RadiateurGaz =>
	value.type === TypeGenerateur.radiateur_gaz;
