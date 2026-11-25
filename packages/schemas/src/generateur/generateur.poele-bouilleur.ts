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

export const PoeleBouilleurDto = GenerateurBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([
		TypeGenerateur.poele_bouilleur,
	]),
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.bois_buche,
		EnergieGenerateur.bois_plaquette,
		EnergieGenerateur.bois_granule,
	]),
	position: PositionDto.omit({ reseau_urbain_id: true }),
	stockage: StockageDto.omit({ ballon_vertical: true }).nullable(),
	signaletique: SignaletiqueDto.pick({
		pn: true,
		mode_combustion: true,
		pveilleuse: true,
		ventouse: true,
		qp0: true,
		rpn: true,
		rpint: true,
	}),
}).meta({ title: "Poêle bouilleur" });

export type PoeleBouilleurDto = z.infer<typeof PoeleBouilleurDto>;
export type PoeleBouilleur = PoeleBouilleurDto;

export function isPoeleBouilleur(
	value: GenerateurDto,
): value is PoeleBouilleurDto;

export function isPoeleBouilleur(value: Generateur): value is PoeleBouilleur;

export function isPoeleBouilleur(
	value: Generateur | GenerateurDto,
): value is PoeleBouilleur | PoeleBouilleurDto {
	return value.type === TypeGenerateur.poele_bouilleur;
}
