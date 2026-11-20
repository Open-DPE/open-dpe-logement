import * as z from "zod";
import type { Generateur } from "./generateur.js";
import {
	TypeGenerateur,
	TypeGenerateurSchema,
	EnergieGenerateur,
	EnergieGenerateurSchema,
	LabelEcs,
	LabelEcsSchema,
	ModeCombustion,
	ModeCombustionSchema,
	PositionSchema,
	SignaletiqueSchema,
	StockageSchema,
	GenerateurBaseSchema,
} from "./generateur.common.js";

const ChauffeEauBaseSchema = GenerateurBaseSchema.extend({
	position: PositionSchema.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false).default(false),
		generateur_multi_batiment: z.literal(false).default(false),
	}),
	signaletique: SignaletiqueSchema.pick({
		pn: true,
		label: true,
		cop: true,
		mode_combustion: true,
		ventouse: true,
		rpn: true,
		qp0: true,
		pveilleuse: true,
	}).extend({
		label: LabelEcsSchema.nullable(),
	}),
});

export const ChauffeEauGazSchema = ChauffeEauBaseSchema.extend({
	type: TypeGenerateurSchema.extract([TypeGenerateur.chauffe_eau]),
	energie: EnergieGenerateurSchema.extract([
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
	stockage: StockageSchema.omit({ ballon_vertical: true }).nullable(),
	signaletique: ChauffeEauBaseSchema.shape.signaletique
		.omit({ cop: true, label: true })
		.extend({
			mode_combustion: ModeCombustionSchema.exclude([
				ModeCombustion.basse_temperature,
			]).nullable(),
		}),
}).meta({ title: "Chauffe-eau gaz" });

export type ChauffeEauGazSchema = z.infer<typeof ChauffeEauGazSchema>;
export type ChauffeEauGaz = ChauffeEauGazSchema;

export const ChauffeEauElectriqueSchema = ChauffeEauBaseSchema.extend({
	type: TypeGenerateurSchema.extract([TypeGenerateur.chauffe_eau]),
	energie: EnergieGenerateurSchema.extract([EnergieGenerateur.electricite]),
	stockage: StockageSchema.nullable(),
	signaletique: ChauffeEauBaseSchema.shape.signaletique.pick({
		pn: true,
		label: true,
	}),
}).meta({ title: "Chauffe-eau électrique" });

export type ChauffeEauElectriqueSchema = z.infer<
	typeof ChauffeEauElectriqueSchema
>;
export type ChauffeEauElectrique = ChauffeEauElectriqueSchema;

export const ChauffeEauClassiqueSchema = z
	.discriminatedUnion("energie", [
		ChauffeEauGazSchema,
		ChauffeEauElectriqueSchema,
	])
	.meta({ title: "Chauffe-eau classique" });

export type ChauffeEauClassiqueSchema = z.infer<
	typeof ChauffeEauClassiqueSchema
>;
export type ChauffeEauClassique = ChauffeEauClassiqueSchema;

export const ChauffeEauThermodynamiqueSchema = ChauffeEauBaseSchema.extend({
	type: TypeGenerateurSchema.extract([
		TypeGenerateur.cet_air_ambiant,
		TypeGenerateur.cet_air_exterieur,
		TypeGenerateur.cet_air_extrait,
	]),
	energie: EnergieGenerateurSchema.extract([EnergieGenerateur.electricite]),
	stockage: StockageSchema.omit({ ballon_vertical: true }).nullable(),
	signaletique: ChauffeEauBaseSchema.shape.signaletique.pick({
		pn: true,
		cop: true,
	}),
}).meta({ title: "Chauffe-eau thermodynamique" });

export type ChauffeEauThermodynamiqueSchema = z.infer<
	typeof ChauffeEauThermodynamiqueSchema
>;
export type ChauffeEauThermodynamique = ChauffeEauThermodynamiqueSchema;

export const ChauffeEauSchema = z
	.discriminatedUnion("type", [
		ChauffeEauClassiqueSchema,
		ChauffeEauThermodynamiqueSchema,
	])
	.meta({ title: "Chauffe-eau" });

export type ChauffeEauSchema = z.infer<typeof ChauffeEauSchema>;
export type ChauffeEau = ChauffeEauSchema;

export const isChauffeEau = (value: Generateur): value is ChauffeEau =>
	value.type === TypeGenerateur.chauffe_eau ||
	value.type === TypeGenerateur.cet_air_ambiant ||
	value.type === TypeGenerateur.cet_air_exterieur ||
	value.type === TypeGenerateur.cet_air_extrait;

export const isChauffeEauGaz = (value: Generateur): value is ChauffeEauGaz =>
	value.type === TypeGenerateur.chauffe_eau &&
	value.energie !== EnergieGenerateur.electricite;

export const isChauffeEauElectrique = (
	value: Generateur,
): value is ChauffeEauElectrique =>
	value.type === TypeGenerateur.chauffe_eau &&
	value.energie === EnergieGenerateur.electricite;

export const isChauffeEauThermodynamique = (
	value: Generateur,
): value is ChauffeEauThermodynamique =>
	value.type === TypeGenerateur.cet_air_ambiant ||
	value.type === TypeGenerateur.cet_air_exterieur ||
	value.type === TypeGenerateur.cet_air_extrait;
