import * as z from "zod";
import type { Generateur, GenerateurDto } from "./generateur.js";
import {
	TypeGenerateur,
	EnergieGenerateur,
	PositionDto,
	SignaletiqueDto,
	GenerateurBaseDto,
} from "./generateur.common.js";

const GenerateurAirChaudBaseDto = GenerateurBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([
		TypeGenerateur.generateur_air_chaud,
	]),
	position: PositionDto.omit({ reseau_urbain_id: true }),
});

export const GenerateurAirChaudCombustionDto =
	GenerateurAirChaudBaseDto.extend({
		energie: GenerateurBaseDto.shape.energie.exclude([
			EnergieGenerateur.reseau_urbain,
			EnergieGenerateur.electricite,
		]),
		signaletique: SignaletiqueDto.pick({
			pn: true,
			mode_combustion: true,
			ventouse: true,
			qp0: true,
			rpn: true,
			rpint: true,
		}),
	}).meta({ title: "Générateur air chaud combustion" });

export type GenerateurAirChaudCombustionDto = z.infer<
	typeof GenerateurAirChaudCombustionDto
>;

export type GenerateurAirChaudCombustion = GenerateurAirChaudCombustionDto;

export const GenerateurAirChaudElectriqueDto =
	GenerateurAirChaudBaseDto.extend({
		energie: GenerateurBaseDto.shape.energie.extract([
			EnergieGenerateur.electricite,
		]),
		signaletique: SignaletiqueDto.pick({ pn: true }),
	}).meta({ title: "Générateur air chaud électrique" });

export type GenerateurAirChaudElectriqueDto = z.infer<
	typeof GenerateurAirChaudElectriqueDto
>;

export type GenerateurAirChaudElectrique = GenerateurAirChaudElectriqueDto;

export const GenerateurAirChaudDto = z
	.discriminatedUnion("energie", [
		GenerateurAirChaudCombustionDto,
		GenerateurAirChaudElectriqueDto,
	])
	.meta({ title: "Générateur air chaud" });

export type GenerateurAirChaudDto = z.infer<typeof GenerateurAirChaudDto>;
export type GenerateurAirChaud = GenerateurAirChaudDto;

export function isGenerateurAirChaud(
	value: GenerateurDto,
): value is GenerateurAirChaudDto;

export function isGenerateurAirChaud(
	value: Generateur,
): value is GenerateurAirChaud;

export function isGenerateurAirChaud(
	value: Generateur | GenerateurDto,
): value is GenerateurAirChaud | GenerateurAirChaudDto {
	return value.type === TypeGenerateur.generateur_air_chaud;
}

export function isGenerateurAirChaudCombustion(
	value: GenerateurDto,
): value is GenerateurAirChaudCombustionDto;

export function isGenerateurAirChaudCombustion(
	value: Generateur,
): value is GenerateurAirChaudCombustion;

export function isGenerateurAirChaudCombustion(
	value: Generateur | GenerateurDto,
): value is GenerateurAirChaudCombustion | GenerateurAirChaudCombustionDto {
	return (
		value.type === TypeGenerateur.generateur_air_chaud &&
		value.energie !== EnergieGenerateur.electricite
	);
}

export function isGenerateurAirChaudElectrique(
	value: GenerateurDto,
): value is GenerateurAirChaudElectriqueDto;

export function isGenerateurAirChaudElectrique(
	value: Generateur,
): value is GenerateurAirChaudElectrique;

export function isGenerateurAirChaudElectrique(
	value: Generateur | GenerateurDto,
): value is GenerateurAirChaudElectrique | GenerateurAirChaudElectriqueDto {
	return (
		value.type === TypeGenerateur.generateur_air_chaud &&
		value.energie === EnergieGenerateur.electricite
	);
}
