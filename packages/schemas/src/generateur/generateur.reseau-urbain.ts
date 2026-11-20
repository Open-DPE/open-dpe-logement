import * as z from "zod";
import type { Generateur } from "./generateur.js";
import {
	TypeGenerateur,
	TypeGenerateurSchema,
	EnergieGenerateur,
	EnergieGenerateurSchema,
	PositionSchema,
	StockageSchema,
	GenerateurBaseSchema,
} from "./generateur.common.js";

export const ReseauUrbainSchema = GenerateurBaseSchema.extend({
	type: TypeGenerateurSchema.extract([TypeGenerateur.reseau_urbain]),
	energie: EnergieGenerateurSchema.extract([EnergieGenerateur.reseau_urbain]),
	position: PositionSchema.extend({
		generateur_collectif: z.literal(true).default(true),
		generateur_multi_batiment: z.literal(true).default(true),
		position_volume_chauffe: z.literal(false).default(false),
	}),
	stockage: StockageSchema.omit({ ballon_vertical: true }).nullable(),
}).meta({ title: "Réseau urbain" });

export type ReseauUrbainSchema = z.infer<typeof ReseauUrbainSchema>;
export type ReseauUrbain = ReseauUrbainSchema;

export const isReseauUrbain = (value: Generateur): value is ReseauUrbain =>
	value.type === TypeGenerateur.reseau_urbain;
