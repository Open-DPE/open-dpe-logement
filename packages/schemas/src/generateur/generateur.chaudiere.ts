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

const ChaudiereBaseSchema = GenerateurBaseSchema.extend({
	type: TypeGenerateurSchema.extract([
		TypeGenerateur.chaudiere,
		TypeGenerateur.chaudiere_murale,
	]),
	position: PositionSchema.omit({ reseau_urbain_id: true }),
	stockage: StockageSchema.omit({ ballon_vertical: true }).nullable(),
});

export const ChaudiereGazSchema = ChaudiereBaseSchema.extend({
	energie: EnergieGenerateurSchema.extract([
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
	signaletique: SignaletiqueSchema.pick({
		pn: true,
		mode_combustion: true,
		ventouse: true,
		regulation: true,
		pveilleuse: true,
		qp0: true,
		rpn: true,
		rpint: true,
		tfonc30: true,
		tfonc100: true,
	}),
}).meta({ title: "Chaudière gaz" });

export type ChaudiereGazSchema = z.infer<typeof ChaudiereGazSchema>;
export type ChaudiereGaz = ChaudiereGazSchema;

export const ChaudiereFioulSchema = ChaudiereGazSchema.extend({
	energie: EnergieGenerateurSchema.extract([EnergieGenerateur.fioul]),
}).meta({ title: "Chaudière fioul" });

export type ChaudiereFioulSchema = z.infer<typeof ChaudiereFioulSchema>;
export type ChaudiereFioul = ChaudiereFioulSchema;

export const ChaudiereBoisSchema = ChaudiereBaseSchema.extend({
	energie: EnergieGenerateurSchema.extract([
		EnergieGenerateur.bois_buche,
		EnergieGenerateur.bois_plaquette,
		EnergieGenerateur.bois_granule,
	]),
	signaletique: SignaletiqueSchema.pick({
		pn: true,
		mode_combustion: true,
		ventouse: true,
		regulation: true,
		pveilleuse: true,
		qp0: true,
		rpn: true,
		rpint: true,
	}),
}).meta({ title: "Chaudière bois" });

export type ChaudiereBoisSchema = z.infer<typeof ChaudiereBoisSchema>;
export type ChaudiereBois = ChaudiereBoisSchema;

export const ChaudiereCharbonSchema = ChaudiereBoisSchema.extend({
	energie: EnergieGenerateurSchema.extract([EnergieGenerateur.charbon]),
}).meta({ title: "Chaudière charbon" });

export type ChaudiereCharbonSchema = z.infer<typeof ChaudiereCharbonSchema>;
export type ChaudiereCharbon = ChaudiereCharbonSchema;

export type ChaudiereCombustion =
	ChaudiereGaz | ChaudiereFioul | ChaudiereBois | ChaudiereCharbon;

export const ChaudiereElectriqueSchema = ChaudiereBaseSchema.extend({
	energie: EnergieGenerateurSchema.extract([EnergieGenerateur.electricite]),
	signaletique: SignaletiqueSchema.pick({ pn: true }),
}).meta({ title: "Chaudière électrique" });

export type ChaudiereElectriqueSchema = z.infer<
	typeof ChaudiereElectriqueSchema
>;

export type ChaudiereElectrique = ChaudiereElectriqueSchema;

export const ChaudiereSchema = z
	.discriminatedUnion("energie", [
		ChaudiereGazSchema,
		ChaudiereFioulSchema,
		ChaudiereBoisSchema,
		ChaudiereCharbonSchema,
		ChaudiereElectriqueSchema,
	])
	.meta({ title: "Chaudière" });

export type ChaudiereSchema = z.infer<typeof ChaudiereSchema>;
export type Chaudiere = ChaudiereSchema;

export const isChaudiere = (value: Generateur): value is Chaudiere =>
	value.type === TypeGenerateur.chaudiere ||
	value.type === TypeGenerateur.chaudiere_murale;

export const isChaudiereCombustion = (
	value: Generateur,
): value is ChaudiereCombustion =>
	isChaudiereGaz(value) ||
	isChaudiereFioul(value) ||
	isChaudiereBois(value) ||
	isChaudiereCharbon(value);

export const isChaudiereGaz = (value: Generateur): value is ChaudiereGaz =>
	isChaudiere(value) &&
	(value.energie === EnergieGenerateur.gaz_naturel ||
		value.energie === EnergieGenerateur.gpl);

export const isChaudiereFioul = (value: Generateur): value is ChaudiereFioul =>
	isChaudiere(value) && value.energie === EnergieGenerateur.fioul;

export const isChaudiereBois = (value: Generateur): value is ChaudiereBois =>
	isChaudiere(value) &&
	(value.energie === EnergieGenerateur.bois_buche ||
		value.energie === EnergieGenerateur.bois_granule ||
		value.energie === EnergieGenerateur.bois_plaquette);

export const isChaudiereCharbon = (
	value: Generateur,
): value is ChaudiereCharbon =>
	isChaudiere(value) && value.energie === EnergieGenerateur.charbon;

export const isChaudiereElectrique = (
	value: Generateur,
): value is ChaudiereElectrique =>
	isChaudiere(value) && value.energie === EnergieGenerateur.electricite;
