import * as z from "zod";
import type { Generateur, GenerateurDto } from "./generateur.js";
import {
	TypeGenerateur,
	EnergieGenerateur,
	PositionDto,
	SignaletiqueDto,
	StockageDto,
	GenerateurBaseDto,
} from "./generateur.common.js";

const ChaudiereBaseDto = GenerateurBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([
		TypeGenerateur.chaudiere,
		TypeGenerateur.chaudiere_murale,
	]),
	position: PositionDto.omit({ reseau_urbain_id: true }),
	stockage: StockageDto.omit({ ballon_vertical: true }).nullable(),
});

export const ChaudiereGazDto = ChaudiereBaseDto.extend({
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
	signaletique: SignaletiqueDto.pick({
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

export type ChaudiereGazDto = z.infer<typeof ChaudiereGazDto>;
export type ChaudiereGaz = ChaudiereGazDto;

export const ChaudiereFioulDto = ChaudiereGazDto.extend({
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.fioul,
	]),
}).meta({ title: "Chaudière fioul" });

export type ChaudiereFioulDto = z.infer<typeof ChaudiereFioulDto>;
export type ChaudiereFioul = ChaudiereFioulDto;

export const ChaudiereBoisDto = ChaudiereBaseDto.extend({
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.bois_buche,
		EnergieGenerateur.bois_plaquette,
		EnergieGenerateur.bois_granule,
	]),
	signaletique: SignaletiqueDto.pick({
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

export type ChaudiereBoisDto = z.infer<typeof ChaudiereBoisDto>;
export type ChaudiereBois = ChaudiereBoisDto;

export const ChaudiereCharbonDto = ChaudiereBoisDto.extend({
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.charbon,
	]),
}).meta({ title: "Chaudière charbon" });

export type ChaudiereCharbonDto = z.infer<typeof ChaudiereCharbonDto>;
export type ChaudiereCharbon = ChaudiereCharbonDto;

export const ChaudiereCombustionDto = z
	.discriminatedUnion("energie", [
		ChaudiereGazDto,
		ChaudiereFioulDto,
		ChaudiereBoisDto,
		ChaudiereCharbonDto,
	])
	.meta({ title: "Chaudière combustion" });

export type ChaudiereCombustionDto = z.infer<typeof ChaudiereCombustionDto>;
export type ChaudiereCombustion = ChaudiereCombustionDto;

export const ChaudiereElectriqueDto = ChaudiereBaseDto.extend({
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.electricite,
	]),
	signaletique: SignaletiqueDto.pick({ pn: true }),
}).meta({ title: "Chaudière électrique" });

export type ChaudiereElectriqueDto = z.infer<typeof ChaudiereElectriqueDto>;

export type ChaudiereElectrique = ChaudiereElectriqueDto;

export const ChaudiereDto = z
	.discriminatedUnion("energie", [
		ChaudiereGazDto,
		ChaudiereFioulDto,
		ChaudiereBoisDto,
		ChaudiereCharbonDto,
		ChaudiereElectriqueDto,
	])
	.meta({ title: "Chaudière" });

export type ChaudiereDto = z.infer<typeof ChaudiereDto>;
export type Chaudiere = ChaudiereDto;

export function isChaudiere(value: GenerateurDto): value is ChaudiereDto;
export function isChaudiere(value: Generateur): value is Chaudiere;
export function isChaudiere(
	value: Generateur | GenerateurDto,
): value is Chaudiere | ChaudiereDto {
	return (
		value.type === TypeGenerateur.chaudiere ||
		value.type === TypeGenerateur.chaudiere_murale
	);
}

export function isChaudiereCombustion(
	value: GenerateurDto,
): value is ChaudiereCombustionDto;

export function isChaudiereCombustion(
	value: Generateur,
): value is ChaudiereCombustion;

export function isChaudiereCombustion(
	value: Generateur | GenerateurDto,
): value is ChaudiereCombustion | ChaudiereCombustionDto {
	return (
		isChaudiereGaz(value) ||
		isChaudiereFioul(value) ||
		isChaudiereBois(value) ||
		isChaudiereCharbon(value)
	);
}

export function isChaudiereGaz(value: GenerateurDto): value is ChaudiereGazDto;
export function isChaudiereGaz(value: Generateur): value is ChaudiereGaz;
export function isChaudiereGaz(
	value: Generateur | GenerateurDto,
): value is ChaudiereGaz | ChaudiereGazDto {
	return (
		isChaudiere(value) &&
		(value.energie === EnergieGenerateur.gaz_naturel ||
			value.energie === EnergieGenerateur.gpl)
	);
}

export function isChaudiereFioul(
	value: GenerateurDto,
): value is ChaudiereFioulDto;

export function isChaudiereFioul(value: Generateur): value is ChaudiereFioul;

export function isChaudiereFioul(
	value: Generateur | GenerateurDto,
): value is ChaudiereFioul | ChaudiereFioulDto {
	return isChaudiere(value) && value.energie === EnergieGenerateur.fioul;
}

export function isChaudiereBois(
	value: GenerateurDto,
): value is ChaudiereBoisDto;

export function isChaudiereBois(value: Generateur): value is ChaudiereBois;

export function isChaudiereBois(
	value: Generateur | GenerateurDto,
): value is ChaudiereBois | ChaudiereBoisDto {
	return (
		isChaudiere(value) &&
		(value.energie === EnergieGenerateur.bois_buche ||
			value.energie === EnergieGenerateur.bois_granule ||
			value.energie === EnergieGenerateur.bois_plaquette)
	);
}

export function isChaudiereCharbon(
	value: GenerateurDto,
): value is ChaudiereCharbonDto;

export function isChaudiereCharbon(
	value: Generateur,
): value is ChaudiereCharbon;

export function isChaudiereCharbon(
	value: Generateur | GenerateurDto,
): value is ChaudiereCharbon | ChaudiereCharbonDto {
	return isChaudiere(value) && value.energie === EnergieGenerateur.charbon;
}

export function isChaudiereElectrique(
	value: GenerateurDto,
): value is ChaudiereElectriqueDto;

export function isChaudiereElectrique(
	value: Generateur,
): value is ChaudiereElectrique;

export function isChaudiereElectrique(
	value: Generateur | GenerateurDto,
): value is ChaudiereElectrique | ChaudiereElectriqueDto {
	return (
		isChaudiere(value) &&
		value.energie === EnergieGenerateur.electricite
	);
}
