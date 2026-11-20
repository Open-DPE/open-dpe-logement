import * as z from "zod";
import type { Generateur } from "./generateur.js";
import {
	TypeGenerateur,
	TypeGenerateurSchema,
	EnergieGenerateur,
	EnergieGenerateurSchema,
	PositionSchema,
	SignaletiqueSchema,
	GenerateurBaseSchema,
} from "./generateur.common.js";

export const ClimatiseurSchema = GenerateurBaseSchema.extend({
	type: TypeGenerateurSchema.extract([TypeGenerateur.climatiseur]),
	energie: EnergieGenerateurSchema.extract([
		EnergieGenerateur.electricite,
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
	position: PositionSchema.omit({ reseau_urbain_id: true }),
	signaletique: SignaletiqueSchema.pick({
		pn: true,
		seer: true,
	}),
}).meta({ title: "Climatiseur" });

export type ClimatiseurSchema = z.infer<typeof ClimatiseurSchema>;
export type Climatiseur = ClimatiseurSchema;

export const isClimatiseur = (value: Generateur): value is Climatiseur =>
	value.type === TypeGenerateur.climatiseur;
