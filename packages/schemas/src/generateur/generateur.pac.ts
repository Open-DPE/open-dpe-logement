import * as z from "zod";
import type { Generateur } from "./generateur.js";
import {
	TypeGenerateur,
	TypeGenerateurSchema,
	EnergieGenerateur,
	EnergieGenerateurSchema,
	BienergieGenerateur,
	BienergieGenerateurSchema,
	PositionSchema,
	SignaletiqueSchema,
	StockageSchema,
	GenerateurBaseSchema,
} from "./generateur.common.js";

const PacBaseSchema = GenerateurBaseSchema.extend({
	energie: EnergieGenerateurSchema.extract([EnergieGenerateur.electricite]),
	position: PositionSchema.omit({ reseau_urbain_id: true }),
});

export const PacAerothermiqueSchema = PacBaseSchema.extend({
	type: TypeGenerateurSchema.extract([TypeGenerateur.pac_air_air]),
	signaletique: SignaletiqueSchema.pick({ pn: true, seer: true, scop: true }),
}).meta({ title: "PAC air/air" });

export type PacAerothermiqueSchema = z.infer<typeof PacAerothermiqueSchema>;
export type PacAerothermique = PacAerothermiqueSchema;

const PacGeothermiqueBaseSchema = PacBaseSchema.extend({
	type: TypeGenerateurSchema.extract([
		TypeGenerateur.pac_air_eau,
		TypeGenerateur.pac_eau_eau,
		TypeGenerateur.pac_eau_glycolee_eau,
		TypeGenerateur.pac_geothermique,
	]),
	stockage: StockageSchema.omit({ ballon_vertical: true }).nullable(),
	signaletique: SignaletiqueSchema.pick({
		pn: true,
		seer: true,
		scop: true,
		cop: true,
	}),
}).meta({ title: "PAC géothermique" });

export const PacClassiqueSchema = PacGeothermiqueBaseSchema.extend({
	bienergie: z.null(),
}).meta({ title: "PAC classique" });

export type PacClassiqueSchema = z.infer<typeof PacClassiqueSchema>;
export type PacClassique = PacClassiqueSchema;

const PacHybrideBaseSchema = PacGeothermiqueBaseSchema.extend({
	signaletique: SignaletiqueSchema.pick({
		pn: true,
		seer: true,
		scop: true,
		cop: true,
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
});

export const PacHybrideGazSchema = PacHybrideBaseSchema.extend({
	bienergie: BienergieGenerateurSchema.extract([
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
}).meta({ title: "PAC hybride gaz" });

export type PacHybrideGazSchema = z.infer<typeof PacHybrideGazSchema>;
export type PacHybrideGaz = PacHybrideGazSchema;

export const PacHybrideFioulSchema = PacHybrideBaseSchema.extend({
	bienergie: BienergieGenerateurSchema.extract([EnergieGenerateur.fioul]),
}).meta({ title: "PAC hybride fioul" });

export type PacHybrideFioulSchema = z.infer<typeof PacHybrideFioulSchema>;
export type PacHybrideFioul = PacHybrideFioulSchema;

export const PacHybrideBoisSchema = PacHybrideBaseSchema.extend({
	bienergie: BienergieGenerateurSchema.extract([
		EnergieGenerateur.bois_buche,
		EnergieGenerateur.bois_plaquette,
		EnergieGenerateur.bois_granule,
	]),
	signaletique: PacHybrideBaseSchema.shape.signaletique.omit({
		tfonc30: true,
		tfonc100: true,
	}),
}).meta({ title: "PAC hybride bois" });

export type PacHybrideBoisSchema = z.infer<typeof PacHybrideBoisSchema>;
export type PacHybrideBois = PacHybrideBoisSchema;

export const PacHybrideSchema = z
	.discriminatedUnion("bienergie", [
		PacHybrideGazSchema,
		PacHybrideFioulSchema,
		PacHybrideBoisSchema,
	])
	.meta({ title: "PAC hybride" });

export type PacHybrideSchema = z.infer<typeof PacHybrideSchema>;
export type PacHybride = PacHybrideSchema;

export const PacGeothermiqueSchema = z
	.discriminatedUnion("bienergie", [
		PacClassiqueSchema,
		PacHybrideGazSchema,
		PacHybrideFioulSchema,
		PacHybrideBoisSchema,
	])
	.meta({ title: "PAC géothermique" });

export type PacGeothermiqueSchema = z.infer<typeof PacGeothermiqueSchema>;
export type PacGeothermique = PacGeothermiqueSchema;

export const PacSchema = z
	.discriminatedUnion("type", [PacAerothermiqueSchema, PacGeothermiqueSchema])
	.meta({ title: "PAC" });

export type PacSchema = z.infer<typeof PacSchema>;
export type Pac = PacSchema;

export const isPac = (value: Generateur): value is Pac =>
	value.type === TypeGenerateur.pac_air_air ||
	value.type === TypeGenerateur.pac_air_eau ||
	value.type === TypeGenerateur.pac_eau_eau ||
	value.type === TypeGenerateur.pac_eau_glycolee_eau ||
	value.type === TypeGenerateur.pac_geothermique;

export const isPacAerothermique = (
	value: Generateur,
): value is PacAerothermique => value.type === TypeGenerateur.pac_air_air;

export const isPacGeothermique = (
	value: Generateur,
): value is PacGeothermique =>
	value.type === TypeGenerateur.pac_air_eau ||
	value.type === TypeGenerateur.pac_eau_eau ||
	value.type === TypeGenerateur.pac_eau_glycolee_eau ||
	value.type === TypeGenerateur.pac_geothermique;

export const isPacClassique = (value: Generateur): value is PacClassique =>
	isPacGeothermique(value) && value.bienergie === null;

export const isPacHybride = (value: Generateur): value is PacHybride =>
	isPacGeothermique(value) && value.bienergie !== null;

export const isPacHybrideGaz = (value: Generateur): value is PacHybrideGaz =>
	isPacHybride(value) &&
	(value.bienergie === EnergieGenerateur.gaz_naturel ||
		value.bienergie === EnergieGenerateur.gpl);

export const isPacHybrideFioul = (
	value: Generateur,
): value is PacHybrideFioul =>
	isPacHybride(value) && value.bienergie === EnergieGenerateur.fioul;

export const isPacHybrideBois = (value: Generateur): value is PacHybrideBois =>
	isPacHybride(value) &&
	(value.bienergie === EnergieGenerateur.bois_buche ||
		value.bienergie === EnergieGenerateur.bois_granule ||
		value.bienergie === EnergieGenerateur.bois_plaquette);
