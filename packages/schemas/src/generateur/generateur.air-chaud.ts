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

const GenerateurAirChaudBaseSchema = GenerateurBaseSchema.extend({
	type: TypeGenerateurSchema.extract([TypeGenerateur.generateur_air_chaud]),
	position: PositionSchema.omit({ reseau_urbain_id: true }),
});

export const GenerateurAirChaudCombustionSchema =
	GenerateurAirChaudBaseSchema.extend({
		energie: EnergieGenerateurSchema.exclude([
			EnergieGenerateur.reseau_urbain,
			EnergieGenerateur.electricite,
		]),
		signaletique: SignaletiqueSchema.pick({
			pn: true,
			mode_combustion: true,
			ventouse: true,
			qp0: true,
			rpn: true,
			rpint: true,
		}),
	}).meta({ title: "Générateur air chaud combustion" });

export type GenerateurAirChaudCombustionSchema = z.infer<
	typeof GenerateurAirChaudCombustionSchema
>;
export type GenerateurAirChaudCombustion = GenerateurAirChaudCombustionSchema;

export const GenerateurAirChaudElectriqueSchema =
	GenerateurAirChaudBaseSchema.extend({
		energie: EnergieGenerateurSchema.extract([EnergieGenerateur.electricite]),
		signaletique: SignaletiqueSchema.pick({ pn: true }),
	}).meta({ title: "Générateur air chaud électrique" });

export type GenerateurAirChaudElectriqueSchema = z.infer<
	typeof GenerateurAirChaudElectriqueSchema
>;
export type GenerateurAirChaudElectrique = GenerateurAirChaudElectriqueSchema;

export const GenerateurAirChaudSchema = z
	.discriminatedUnion("energie", [
		GenerateurAirChaudCombustionSchema,
		GenerateurAirChaudElectriqueSchema,
	])
	.meta({ title: "Générateur air chaud" });

export type GenerateurAirChaudSchema = z.infer<typeof GenerateurAirChaudSchema>;
export type GenerateurAirChaud = GenerateurAirChaudSchema;

export const isGenerateurAirChaud = (
	value: Generateur,
): value is GenerateurAirChaud =>
	value.type === TypeGenerateur.generateur_air_chaud;

export const isGenerateurAirChaudCombustion = (
	value: Generateur,
): value is GenerateurAirChaudCombustion =>
	value.type === TypeGenerateur.generateur_air_chaud &&
	value.energie !== EnergieGenerateur.electricite;

export const isGenerateurAirChaudElectrique = (
	value: Generateur,
): value is GenerateurAirChaudElectrique =>
	value.type === TypeGenerateur.generateur_air_chaud &&
	value.energie === EnergieGenerateur.electricite;
