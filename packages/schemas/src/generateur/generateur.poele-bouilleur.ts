import * as z from "zod";
import type { Generateur } from "./generateur.js";
import {
	TypeGenerateur,
	TypeGenerateurSchema,
	EnergieGenerateur,
	EnergieGenerateurSchema,
	PositionSchema,
	SignaletiqueSchema,
	StockageSchema,
	GenerateurBaseSchema,
} from "./generateur.common.js";

export const PoeleBouilleurSchema = GenerateurBaseSchema.extend({
	type: TypeGenerateurSchema.extract([TypeGenerateur.poele_bouilleur]),
	energie: EnergieGenerateurSchema.extract([
		EnergieGenerateur.bois_buche,
		EnergieGenerateur.bois_plaquette,
		EnergieGenerateur.bois_granule,
	]),
	position: PositionSchema.omit({ reseau_urbain_id: true }),
	stockage: StockageSchema.omit({ ballon_vertical: true }).nullable(),
	signaletique: SignaletiqueSchema.pick({
		pn: true,
		mode_combustion: true,
		pveilleuse: true,
		ventouse: true,
		qp0: true,
		rpn: true,
		rpint: true,
	}),
}).meta({ title: "Poêle bouilleur" });

export type PoeleBouilleurSchema = z.infer<typeof PoeleBouilleurSchema>;
export type PoeleBouilleur = PoeleBouilleurSchema;

export const isPoeleBouilleur = (value: Generateur): value is PoeleBouilleur =>
	value.type === TypeGenerateur.poele_bouilleur;
