import * as z from "zod";
import type { Generateur, GenerateurDto } from "./generateur.js";
import {
	TypeGenerateur,
	EnergieGenerateur,
	Label,
	PositionDto,
	SignaletiqueDto,
	GenerateurBaseDto,
} from "./generateur.common.js";

export const RadiateurGazDto = GenerateurBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([TypeGenerateur.radiateur_gaz]),
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.gaz_naturel,
		EnergieGenerateur.gpl,
	]),
	position: PositionDto.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false),
		generateur_multi_batiment: z.literal(false),
		position_volume_chauffe: z.literal(true),
	}),
	signaletique: SignaletiqueDto.pick({
		pn: true,
		label: true,
		rpn: true,
	}).extend({
		label: SignaletiqueDto.shape.label
			.unwrap()
			.extract([Label.flamme_verte])
			.nullable(),
	}),
}).meta({ title: "Radiateur gaz" });

export type RadiateurGazDto = z.infer<typeof RadiateurGazDto>;
export type RadiateurGaz = RadiateurGazDto;

export function isRadiateurGaz(value: GenerateurDto): value is RadiateurGazDto;
export function isRadiateurGaz(value: Generateur): value is RadiateurGaz;
export function isRadiateurGaz(
	value: Generateur | GenerateurDto,
): value is RadiateurGaz | RadiateurGazDto {
	return value.type === TypeGenerateur.radiateur_gaz;
}
