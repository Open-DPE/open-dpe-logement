import * as z from "zod";
import type { Generateur, GenerateurDto } from "./generateur.js";
import {
	TypeGenerateur,
	EnergieGenerateur,
	Label,
	ModeCombustion,
	PositionDto,
	SignaletiqueDto,
	StockageDto,
	GenerateurBaseDto,
} from "./generateur.common.js";

const ChauffeEauBaseDto = GenerateurBaseDto.extend({
	position: PositionDto.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false),
		generateur_multi_batiment: z.literal(false),
	}),
	signaletique: SignaletiqueDto.pick({
		pn: true,
		label: true,
		cop: true,
		mode_combustion: true,
		ventouse: true,
		rpn: true,
		qp0: true,
		pveilleuse: true,
	}).extend({
		label: SignaletiqueDto.shape.label
			.unwrap()
			.extract([
				Label.ne_performance_a,
				Label.ne_performance_b,
				Label.ne_performance_c,
			])
			.nullable(),
		mode_combustion: SignaletiqueDto.shape.mode_combustion
			.unwrap()
			.extract([ModeCombustion.standard, ModeCombustion.condensation])
			.meta({ title: "Mode de combustion" })
			.nullable(),
	}),
});

export const ChauffeEauGazDto = ChauffeEauBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([TypeGenerateur.chauffe_eau]),
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
	stockage: StockageDto.omit({ ballon_vertical: true }).nullable(),
	signaletique: ChauffeEauBaseDto.shape.signaletique.omit({
		cop: true,
		label: true,
	}),
}).meta({ title: "Chauffe-eau gaz" });

export type ChauffeEauGazDto = z.infer<typeof ChauffeEauGazDto>;
export type ChauffeEauGaz = ChauffeEauGazDto;

export const ChauffeEauElectriqueDto = ChauffeEauBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([TypeGenerateur.chauffe_eau]),
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.electricite,
	]),
	stockage: StockageDto.nullable(),
	signaletique: ChauffeEauBaseDto.shape.signaletique.pick({
		pn: true,
		label: true,
	}),
}).meta({ title: "Chauffe-eau électrique" });

export type ChauffeEauElectriqueDto = z.infer<typeof ChauffeEauElectriqueDto>;
export type ChauffeEauElectrique = ChauffeEauElectriqueDto;

export const ChauffeEauClassiqueDto = z
	.discriminatedUnion("energie", [ChauffeEauGazDto, ChauffeEauElectriqueDto])
	.meta({ title: "Chauffe-eau classique" });

export type ChauffeEauClassiqueDto = z.infer<typeof ChauffeEauClassiqueDto>;
export type ChauffeEauClassique = ChauffeEauClassiqueDto;

export const ChauffeEauThermodynamiqueDto = ChauffeEauBaseDto.extend({
	type: ChauffeEauBaseDto.shape.type.extract([
		TypeGenerateur.cet_air_ambiant,
		TypeGenerateur.cet_air_exterieur,
		TypeGenerateur.cet_air_extrait,
	]),
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.electricite,
	]),
	stockage: StockageDto.omit({ ballon_vertical: true }).nullable(),
	signaletique: ChauffeEauBaseDto.shape.signaletique.pick({
		pn: true,
		cop: true,
	}),
}).meta({ title: "Chauffe-eau thermodynamique" });

export type ChauffeEauThermodynamiqueDto = z.infer<
	typeof ChauffeEauThermodynamiqueDto
>;
export type ChauffeEauThermodynamique = ChauffeEauThermodynamiqueDto;

export const ChauffeEauDto = z
	.discriminatedUnion("type", [
		ChauffeEauClassiqueDto,
		ChauffeEauThermodynamiqueDto,
	])
	.meta({ title: "Chauffe-eau" });

export type ChauffeEauDto = z.infer<typeof ChauffeEauDto>;
export type ChauffeEau = ChauffeEauDto;

export function isChauffeEau(value: GenerateurDto): value is ChauffeEauDto;
export function isChauffeEau(value: Generateur): value is ChauffeEau;
export function isChauffeEau(
	value: Generateur | GenerateurDto,
): value is ChauffeEau | ChauffeEauDto {
	return (
		value.type === TypeGenerateur.chauffe_eau ||
		value.type === TypeGenerateur.cet_air_ambiant ||
		value.type === TypeGenerateur.cet_air_exterieur ||
		value.type === TypeGenerateur.cet_air_extrait
	);
}

export function isChauffeEauGaz(
	value: GenerateurDto,
): value is ChauffeEauGazDto;

export function isChauffeEauGaz(value: Generateur): value is ChauffeEauGaz;

export function isChauffeEauGaz(
	value: Generateur | GenerateurDto,
): value is ChauffeEauGaz | ChauffeEauGazDto {
	return (
		value.type === TypeGenerateur.chauffe_eau &&
		value.energie !== EnergieGenerateur.electricite
	);
}

export function isChauffeEauElectrique(
	value: GenerateurDto,
): value is ChauffeEauElectriqueDto;

export function isChauffeEauElectrique(
	value: Generateur,
): value is ChauffeEauElectrique;

export function isChauffeEauElectrique(
	value: Generateur | GenerateurDto,
): value is ChauffeEauElectrique | ChauffeEauElectriqueDto {
	return (
		value.type === TypeGenerateur.chauffe_eau &&
		value.energie === EnergieGenerateur.electricite
	);
}

export function isChauffeEauThermodynamique(
	value: GenerateurDto,
): value is ChauffeEauThermodynamiqueDto;

export function isChauffeEauThermodynamique(
	value: Generateur,
): value is ChauffeEauThermodynamique;

export function isChauffeEauThermodynamique(
	value: Generateur | GenerateurDto,
): value is ChauffeEauThermodynamique | ChauffeEauThermodynamiqueDto {
	return (
		value.type === TypeGenerateur.cet_air_ambiant ||
		value.type === TypeGenerateur.cet_air_exterieur ||
		value.type === TypeGenerateur.cet_air_extrait
	);
}
