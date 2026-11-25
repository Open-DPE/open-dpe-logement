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

export const EmetteurElectriqueDto = GenerateurBaseDto.extend({
	type: GenerateurBaseDto.shape.type.extract([
		TypeGenerateur.convecteur_bi_jonction,
		TypeGenerateur.convecteur_electrique,
		TypeGenerateur.panneau_rayonnant_electrique,
		TypeGenerateur.plafond_rayonnant_electrique,
		TypeGenerateur.plancher_rayonnant_electrique,
		TypeGenerateur.radiateur_electrique,
		TypeGenerateur.radiateur_electrique_accumulation,
	]),
	energie: GenerateurBaseDto.shape.energie.extract([
		EnergieGenerateur.electricite,
	]),
	position: PositionDto.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false),
		generateur_multi_batiment: z.literal(false),
		position_volume_chauffe: z.literal(true),
	}),
	signaletique: SignaletiqueDto.pick({ pn: true, label: true }).extend({
		label: SignaletiqueDto.shape.label
			.unwrap()
			.extract([Label.nf_performance])
			.nullable(),
	}),
}).meta({ title: "Emetteur électrique" });

export type EmetteurElectriqueDto = z.infer<typeof EmetteurElectriqueDto>;
export type EmetteurElectrique = EmetteurElectriqueDto;

export function isEmetteurElectrique(
	value: GenerateurDto,
): value is EmetteurElectriqueDto;

export function isEmetteurElectrique(
	value: Generateur,
): value is EmetteurElectrique;

export function isEmetteurElectrique(
	value: Generateur | GenerateurDto,
): value is EmetteurElectrique | EmetteurElectriqueDto {
	return (
		value.type === TypeGenerateur.convecteur_bi_jonction ||
		value.type === TypeGenerateur.convecteur_electrique ||
		value.type === TypeGenerateur.panneau_rayonnant_electrique ||
		value.type === TypeGenerateur.plafond_rayonnant_electrique ||
		value.type === TypeGenerateur.plancher_rayonnant_electrique ||
		value.type === TypeGenerateur.radiateur_electrique ||
		value.type === TypeGenerateur.radiateur_electrique_accumulation
	);
}
