import * as z from "zod";
import type { Generateur, GenerateurDto } from "./generateur.js";
import {
	PositionDto,
	SignaletiqueDto,
	StockageDto,
	GenerateurBaseDto,
} from "./generateur.common.js";

export const GenerateurInconnuDto = GenerateurBaseDto.extend({
	type: z.literal(null),
	energie: z.literal(null),
	position: PositionDto.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(true),
		position_volume_chauffe: z.literal(false),
	}),
	signaletique: SignaletiqueDto.pick({ pn: true }),
	stockage: StockageDto.omit({ ballon_vertical: true }).nullable(),
}).meta({ title: "Générateur inconnu" });

export type GenerateurInconnuDto = z.infer<typeof GenerateurInconnuDto>;
export type GenerateurInconnu = GenerateurInconnuDto;

export function isGenerateurInconnu(
	value: GenerateurDto,
): value is GenerateurInconnuDto;

export function isGenerateurInconnu(
	value: Generateur,
): value is GenerateurInconnu;

export function isGenerateurInconnu(
	value: Generateur | GenerateurDto,
): value is GenerateurInconnu | GenerateurInconnuDto {
	return value.type === null;
}
