import * as z from "zod";
import type { Generateur, GenerateurDto } from "./generateur.js";
import {
	TypeGenerateur,
	EnergieGenerateur,
	PositionDto,
	StockageDto,
	GenerateurBaseDto,
} from "./generateur.common.js";

export const ReseauUrbainDto = GenerateurBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([TypeGenerateur.reseau_urbain]),
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.reseau_urbain,
	]),
	position: PositionDto.extend({
		generateur_collectif: z.literal(true),
		generateur_multi_batiment: z.literal(true),
		position_volume_chauffe: z.literal(false),
	}),
	stockage: StockageDto.omit({ ballon_vertical: true }).nullable(),
}).meta({ title: "Réseau urbain" });

export type ReseauUrbainDto = z.infer<typeof ReseauUrbainDto>;
export type ReseauUrbain = ReseauUrbainDto;

export function isReseauUrbain(value: GenerateurDto): value is ReseauUrbainDto;
export function isReseauUrbain(value: Generateur): value is ReseauUrbain;
export function isReseauUrbain(
	value: GenerateurDto | Generateur,
): value is ReseauUrbainDto | ReseauUrbain {
	return value.type === TypeGenerateur.reseau_urbain;
}
