import * as z from "zod";
import type { EnumValues, Override } from "../utils.js";
import { reference, description, annee } from "../common/common.js";

import {
	Mitoyennete,
	Inertie,
	IsolationSchema,
	PositionLocalNonChauffeSchema,
	PositionAutresSchema,
	type PositionLiee,
	type ParoiContext,
	parsePosition,
	checkAnneesParoi,
	TypeParoi,
} from "./enveloppe.paroi.common.js";

export const TypePlancherBas = {
	plancher_avec_ou_sans_remplissage: "plancher_avec_ou_sans_remplissage",
	plancher_entre_solives_metalliques: "plancher_entre_solives_metalliques",
	plancher_entre_solives_bois: "plancher_entre_solives_bois",
	plancher_bois_sur_solives_metalliques:
		"plancher_bois_sur_solives_metalliques",
	bardeaux_et_remplissage: "bardeaux_et_remplissage",
	voutains_sur_solives_metalliques: "voutains_sur_solives_metalliques",
	voutains_briques_ou_moellons: "voutains_briques_ou_moellons",
	dalle_beton: "dalle_beton",
	plancher_bois_sur_solives_bois: "plancher_bois_sur_solives_bois",
	plancher_lourd_type_entrevous_terre_cuite_ou_poutrelles_beton:
		"plancher_lourd_type_entrevous_terre_cuite_ou_poutrelles_beton",
	plancher_entrevous_isolant: "plancher_entrevous_isolant",
} as const;

export const TypePlancherBasSchema = z.enum(TypePlancherBas);

export type TypePlancherBas = EnumValues<typeof TypePlancherBas>;

const _PositionSchema = z.object({
	surface: z.number().positive(),
});

const PositionTerrePleinSchema = PositionAutresSchema.extend({
	..._PositionSchema.shape,
	mitoyennete: z
		.enum(Mitoyennete)
		.extract([
			Mitoyennete.vide_sanitaire,
			Mitoyennete.terre_plein,
			Mitoyennete.sous_sol_non_chauffe,
		])
		.meta({ title: "Mitoyenneté" }),
	surface_ue: z
		.number()
		.positive()
		.meta({ title: "Surface du terre plein", unit: "m²" }),
	perimetre_ue: z
		.number()
		.positive()
		.meta({ title: "Périmètre du terre plein", unit: "m" }),
});

const PositionSchema = z.discriminatedUnion("mitoyennete", [
	PositionTerrePleinSchema,
	PositionLocalNonChauffeSchema.extend(_PositionSchema.shape),
	PositionAutresSchema.extend({
		..._PositionSchema.shape,
		mitoyennete: z
			.enum(Mitoyennete)
			.exclude([
				Mitoyennete.vide_sanitaire,
				Mitoyennete.terre_plein,
				Mitoyennete.sous_sol_non_chauffe,
				Mitoyennete.local_non_chauffe,
			])
			.meta({ title: "Mitoyenneté" }),
	}),
]);

export type PositionSchema = z.infer<typeof PositionSchema>;
export type Position = PositionLiee<PositionSchema>;

export const PlancherBasSchema = z
	.object({
		reference,
		description,
		type: TypePlancherBasSchema.nullable(),
		inertie: z.enum(Inertie).nullable().meta({ title: "Inertie" }),
		annee_construction: annee
			.nullable()
			.meta({ title: "Année de construction" }),
		annee_renovation: annee.nullable().meta({ title: "Année de rénovation" }),
		u0: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique nu connu et justifié",
			unit: "W/m².K",
		}),
		u: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique connu et justifié",
			unit: "W/m².K",
		}),
		position: PositionSchema.meta({ title: "Position" }),
		isolation: IsolationSchema.meta({ title: "Isolation" }),
	})
	.meta({ title: "Plancher bas" });

export type PlancherBasSchema = z.infer<typeof PlancherBasSchema>;

export type PlancherBas = Override<
	PlancherBasSchema,
	{ position: Position }
> & {
	_kind: typeof TypeParoi.plancher_bas;
};

/**
 * Règles :
 * - L'année de construction doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année de rénovation doit être supérieure ou égale à l'année de construction du plancher bas
 * - L'année de rénovation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année d'installation de l'isolation doit être supérieure ou égale à l'année de construction du bâtiment et du plancher bas
 * - L'année d'installation de l'isolation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 *
 * @throws {ParseError}
 */
export const parsePlancherBas = (
	val: PlancherBasSchema,
	ctx: ParoiContext,
): PlancherBas => {
	checkAnneesParoi(val, ctx);

	return {
		...val,
		_kind: TypeParoi.plancher_bas,
		position: parsePosition(val.position, {
			...ctx,
			path: [...ctx.path, "position"],
		}),
	};
};
