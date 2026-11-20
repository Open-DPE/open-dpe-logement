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

export const PoeleOuInsertSchema = GenerateurBaseSchema.extend({
	type: TypeGenerateurSchema.extract([
		TypeGenerateur.cuisiniere,
		TypeGenerateur.foyer_ferme,
		TypeGenerateur.insert,
		TypeGenerateur.poele,
	]),
	energie: EnergieGenerateurSchema.exclude([
		EnergieGenerateur.electricite,
		EnergieGenerateur.reseau_urbain,
	]),
	position: PositionSchema.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false).default(false),
		generateur_multi_batiment: z.literal(false).default(false),
		position_volume_chauffe: z.literal(true).default(true),
	}),
	signaletique: SignaletiqueSchema.pick({ pn: true, label: true }).extend({
		label: LabelSchema.extract([Label.flamme_verte]).nullable(),
	}),
}).meta({ title: "Poêle ou insert" });

export type PoeleOuInsertSchema = z.infer<typeof PoeleOuInsertSchema>;
export type PoeleOuInsert = PoeleOuInsertSchema;

export const isPoeleOuInsert = (value: Generateur): value is PoeleOuInsert =>
	value.type === TypeGenerateur.cuisiniere ||
	value.type === TypeGenerateur.foyer_ferme ||
	value.type === TypeGenerateur.insert ||
	value.type === TypeGenerateur.poele;
