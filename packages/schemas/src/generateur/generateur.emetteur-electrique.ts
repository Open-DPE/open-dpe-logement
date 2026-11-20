import * as z from "zod";
import type { Generateur } from "./generateur.js";
import {
	TypeGenerateur,
	TypeGenerateurSchema,
	EnergieGenerateur,
	EnergieGenerateurSchema,
	Label,
	LabelSchema,
	PositionSchema,
	SignaletiqueSchema,
	GenerateurBaseSchema,
} from "./generateur.common.js";

export const EmetteurElectriqueSchema = GenerateurBaseSchema.extend({
	type: TypeGenerateurSchema.extract([
		TypeGenerateur.convecteur_bi_jonction,
		TypeGenerateur.convecteur_electrique,
		TypeGenerateur.panneau_rayonnant_electrique,
		TypeGenerateur.plafond_rayonnant_electrique,
		TypeGenerateur.plancher_rayonnant_electrique,
		TypeGenerateur.radiateur_electrique,
		TypeGenerateur.radiateur_electrique_accumulation,
	]),
	energie: EnergieGenerateurSchema.extract([EnergieGenerateur.electricite]),
	position: PositionSchema.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false).default(false),
		generateur_multi_batiment: z.literal(false).default(false),
		position_volume_chauffe: z.literal(true).default(true),
	}),
	signaletique: SignaletiqueSchema.pick({ pn: true, label: true }).extend({
		label: LabelSchema.extract([Label.nf_performance]).nullable(),
	}),
}).meta({ title: "Emetteur électrique" });

export type EmetteurElectriqueSchema = z.infer<typeof EmetteurElectriqueSchema>;
export type EmetteurElectrique = EmetteurElectriqueSchema;

export const isEmetteurElectrique = (
	value: Generateur,
): value is EmetteurElectrique =>
	value.type === TypeGenerateur.convecteur_bi_jonction ||
	value.type === TypeGenerateur.convecteur_electrique ||
	value.type === TypeGenerateur.panneau_rayonnant_electrique ||
	value.type === TypeGenerateur.plafond_rayonnant_electrique ||
	value.type === TypeGenerateur.plancher_rayonnant_electrique ||
	value.type === TypeGenerateur.radiateur_electrique ||
	value.type === TypeGenerateur.radiateur_electrique_accumulation;
