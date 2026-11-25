import * as z from "zod";
import type { Generateur, GenerateurDto } from "./generateur.js";
import {
	TypeGenerateur,
	EnergieGenerateur,
	BienergieGenerateur,
	PositionDto,
	SignaletiqueDto,
	StockageDto,
	GenerateurBaseDto,
} from "./generateur.common.js";

const PacBaseDto = GenerateurBaseDto.extend({
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.electricite,
	]),
	position: PositionDto.omit({ reseau_urbain_id: true }),
});

export const PacAerothermiqueDto = PacBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([TypeGenerateur.pac_air_air]),
	signaletique: SignaletiqueDto.pick({ pn: true, seer: true, scop: true }),
}).meta({ title: "PAC air/air" });

export type PacAerothermiqueDto = z.infer<typeof PacAerothermiqueDto>;
export type PacAerothermique = PacAerothermiqueDto;

const PacGeothermiqueBaseDto = PacBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([
		TypeGenerateur.pac_air_eau,
		TypeGenerateur.pac_eau_eau,
		TypeGenerateur.pac_eau_glycolee_eau,
		TypeGenerateur.pac_geothermique,
	]),
	stockage: StockageDto.omit({ ballon_vertical: true }).nullable(),
	signaletique: SignaletiqueDto.pick({
		pn: true,
		seer: true,
		scop: true,
		cop: true,
	}),
}).meta({ title: "PAC géothermique" });

export const PacClassiqueDto = PacGeothermiqueBaseDto.extend({
	bienergie: z.null(),
}).meta({ title: "PAC classique" });

export type PacClassiqueDto = z.infer<typeof PacClassiqueDto>;
export type PacClassique = PacClassiqueDto;

const PacHybrideBaseDto = PacGeothermiqueBaseDto.extend({
	bienergie: z.enum(BienergieGenerateur).meta({ title: "Bienergie" }),
	signaletique: SignaletiqueDto.pick({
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

export const PacHybrideGazDto = PacHybrideBaseDto.extend({
	bienergie: PacHybrideBaseDto.shape.bienergie.extract([
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
}).meta({ title: "PAC hybride gaz" });

export type PacHybrideGazDto = z.infer<typeof PacHybrideGazDto>;
export type PacHybrideGaz = PacHybrideGazDto;

export const PacHybrideFioulDto = PacHybrideBaseDto.extend({
	bienergie: PacHybrideBaseDto.shape.bienergie.extract([
		EnergieGenerateur.fioul,
	]),
}).meta({ title: "PAC hybride fioul" });

export type PacHybrideFioulDto = z.infer<typeof PacHybrideFioulDto>;
export type PacHybrideFioul = PacHybrideFioulDto;

export const PacHybrideBoisDto = PacHybrideBaseDto.extend({
	bienergie: PacHybrideBaseDto.shape.bienergie.extract([
		EnergieGenerateur.bois_buche,
		EnergieGenerateur.bois_plaquette,
		EnergieGenerateur.bois_granule,
	]),
	signaletique: PacHybrideBaseDto.shape.signaletique.omit({
		tfonc30: true,
		tfonc100: true,
	}),
}).meta({ title: "PAC hybride bois" });

export type PacHybrideBoisDto = z.infer<typeof PacHybrideBoisDto>;
export type PacHybrideBois = PacHybrideBoisDto;

export const PacHybrideDto = z
	.discriminatedUnion("bienergie", [
		PacHybrideGazDto,
		PacHybrideFioulDto,
		PacHybrideBoisDto,
	])
	.meta({ title: "PAC hybride" });

export type PacHybrideDto = z.infer<typeof PacHybrideDto>;
export type PacHybride = PacHybrideDto;

export const PacGeothermiqueDto = z
	.discriminatedUnion("bienergie", [
		PacClassiqueDto,
		PacHybrideGazDto,
		PacHybrideFioulDto,
		PacHybrideBoisDto,
	])
	.meta({ title: "PAC géothermique" });

export type PacGeothermiqueDto = z.infer<typeof PacGeothermiqueDto>;
export type PacGeothermique = PacGeothermiqueDto;

export const PacDto = z
	.discriminatedUnion("type", [PacAerothermiqueDto, PacGeothermiqueDto])
	.meta({ title: "PAC" });

export type PacDto = z.infer<typeof PacDto>;
export type Pac = PacDto;

export function isPac(value: GenerateurDto): value is PacDto;
export function isPac(value: Generateur): value is Pac;
export function isPac(
	value: Generateur | GenerateurDto,
): value is Pac | PacDto {
	return (
		value.type === TypeGenerateur.pac_air_air ||
		value.type === TypeGenerateur.pac_air_eau ||
		value.type === TypeGenerateur.pac_eau_eau ||
		value.type === TypeGenerateur.pac_eau_glycolee_eau ||
		value.type === TypeGenerateur.pac_geothermique
	);
}

export function isPacAerothermique(
	value: GenerateurDto,
): value is PacAerothermiqueDto;

export function isPacAerothermique(
	value: Generateur,
): value is PacAerothermique;

export function isPacAerothermique(
	value: Generateur | GenerateurDto,
): value is PacAerothermique | PacAerothermiqueDto {
	return value.type === TypeGenerateur.pac_air_air;
}

export function isPacGeothermique(
	value: GenerateurDto,
): value is PacGeothermiqueDto;

export function isPacGeothermique(value: Generateur): value is PacGeothermique;

export function isPacGeothermique(
	value: Generateur | GenerateurDto,
): value is PacGeothermique | PacGeothermiqueDto {
	return (
		value.type === TypeGenerateur.pac_air_eau ||
		value.type === TypeGenerateur.pac_eau_eau ||
		value.type === TypeGenerateur.pac_eau_glycolee_eau ||
		value.type === TypeGenerateur.pac_geothermique
	);
}

export function isPacClassique(value: GenerateurDto): value is PacClassiqueDto;
export function isPacClassique(value: Generateur): value is PacClassique;
export function isPacClassique(
	value: Generateur | GenerateurDto,
): value is PacClassique | PacClassiqueDto {
	return isPacGeothermique(value) && value.bienergie === null;
}

export function isPacHybride(value: GenerateurDto): value is PacHybrideDto;
export function isPacHybride(value: Generateur): value is PacHybride;
export function isPacHybride(
	value: Generateur | GenerateurDto,
): value is PacHybride | PacHybrideDto {
	return isPacGeothermique(value) && value.bienergie !== null;
}

export function isPacHybrideGaz(
	value: GenerateurDto,
): value is PacHybrideGazDto;

export function isPacHybrideGaz(value: Generateur): value is PacHybrideGaz;

export function isPacHybrideGaz(
	value: Generateur | GenerateurDto,
): value is PacHybrideGaz | PacHybrideGazDto {
	return (
		isPacHybride(value) &&
		(value.bienergie === EnergieGenerateur.gaz_naturel ||
			value.bienergie === EnergieGenerateur.gpl)
	);
}

export function isPacHybrideFioul(
	value: GenerateurDto,
): value is PacHybrideFioulDto;

export function isPacHybrideFioul(value: Generateur): value is PacHybrideFioul;

export function isPacHybrideFioul(
	value: Generateur | GenerateurDto,
): value is PacHybrideFioul | PacHybrideFioulDto {
	return isPacHybride(value) && value.bienergie === EnergieGenerateur.fioul;
}

export function isPacHybrideBois(
	value: GenerateurDto,
): value is PacHybrideBoisDto;

export function isPacHybrideBois(value: Generateur): value is PacHybrideBois;

export function isPacHybrideBois(
	value: Generateur | GenerateurDto,
): value is PacHybrideBois | PacHybrideBoisDto {
	return (
		isPacHybride(value) &&
		(value.bienergie === EnergieGenerateur.bois_buche ||
			value.bienergie === EnergieGenerateur.bois_granule ||
			value.bienergie === EnergieGenerateur.bois_plaquette)
	);
}
