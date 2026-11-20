import * as z from "zod";
import type { Generateur } from "./generateur.js";
import {
	PositionSchema,
	SignaletiqueSchema,
	StockageSchema,
	GenerateurBaseSchema,
} from "./generateur.common.js";

export const GenerateurInconnuSchema = GenerateurBaseSchema.extend({
	type: z.literal(null),
	energie: z.literal(null),
	position: PositionSchema.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(true).default(true),
		position_volume_chauffe: z.literal(false).default(false),
	}),
	signaletique: SignaletiqueSchema.pick({ pn: true }),
	stockage: StockageSchema.omit({ ballon_vertical: true }).nullable(),
}).meta({ title: "Générateur inconnu" });

export type GenerateurInconnuSchema = z.infer<typeof GenerateurInconnuSchema>;
export type GenerateurInconnu = GenerateurInconnuSchema;

export const isGenerateurInconnu = (
	value: Generateur,
): value is GenerateurInconnu => value.type === null;
