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

export const PoeleOuInsertDto = GenerateurBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([
		TypeGenerateur.cuisiniere,
		TypeGenerateur.foyer_ferme,
		TypeGenerateur.insert,
		TypeGenerateur.poele,
	]),
	energie: GenerateurBaseDto.shape.energie.exclude([
		EnergieGenerateur.electricite,
		EnergieGenerateur.reseau_urbain,
	]),
	position: PositionDto.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false),
		generateur_multi_batiment: z.literal(false),
		position_volume_chauffe: z.literal(true),
	}),
	signaletique: SignaletiqueDto.pick({ pn: true, label: true }).extend({
		label: SignaletiqueDto.shape.label
			.unwrap()
			.extract([Label.flamme_verte])
			.nullable(),
	}),
}).meta({ title: "Poêle ou insert" });

export type PoeleOuInsertDto = z.infer<typeof PoeleOuInsertDto>;
export type PoeleOuInsert = PoeleOuInsertDto;

export function isPoeleOuInsert(
	value: GenerateurDto,
): value is PoeleOuInsertDto;

export function isPoeleOuInsert(value: Generateur): value is PoeleOuInsert;

export function isPoeleOuInsert(
	value: Generateur | GenerateurDto,
): value is PoeleOuInsert | PoeleOuInsertDto {
	return (
		value.type === TypeGenerateur.cuisiniere ||
		value.type === TypeGenerateur.foyer_ferme ||
		value.type === TypeGenerateur.insert ||
		value.type === TypeGenerateur.poele
	);
}
