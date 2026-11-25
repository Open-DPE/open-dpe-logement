import * as z from "zod";
import type { Generateur, GenerateurDto } from "./generateur.js";
import {
	TypeGenerateur,
	EnergieGenerateur,
	PositionDto,
	SignaletiqueDto,
	GenerateurBaseDto,
} from "./generateur.common.js";

export const ClimatiseurDto = GenerateurBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([TypeGenerateur.climatiseur]),
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.electricite,
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
	position: PositionDto.omit({ reseau_urbain_id: true }),
	signaletique: SignaletiqueDto.pick({
		pn: true,
		seer: true,
	}),
}).meta({ title: "Climatiseur" });

export type ClimatiseurDto = z.infer<typeof ClimatiseurDto>;
export type Climatiseur = ClimatiseurDto;

export function isClimatiseur(value: GenerateurDto): value is ClimatiseurDto;
export function isClimatiseur(value: Generateur): value is Climatiseur;
export function isClimatiseur(
	value: Generateur | GenerateurDto,
): value is Climatiseur | ClimatiseurDto {
	return value.type === TypeGenerateur.climatiseur;
}
