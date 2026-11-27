import * as z from "zod";
import type { Context } from "../parser.js";
import { type EnumValues, type Override, parseSchema } from "../utils.js";
import { reference, description, annee } from "../common/common.js";
import {
	checkParoiOpaque,
	parseParoiOpaque,
	parsePosition,
} from "./enveloppe.paroi.js";

import {
	Mitoyennete,
	Inertie,
	IsolationDto,
	PositionLocalNonChauffeDto,
	PositionAutresDto,
	type PositionLiee,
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

export type TypePlancherBas = EnumValues<typeof TypePlancherBas>;

const PositionBaseDto = z.object({
	surface: z.number().positive(),
});

const PositionTerrePleinDto = PositionAutresDto.extend({
	...PositionBaseDto.shape,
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

const PositionDto = z.discriminatedUnion("mitoyennete", [
	PositionTerrePleinDto,
	PositionLocalNonChauffeDto.extend(PositionBaseDto.shape),
	PositionAutresDto.extend({
		...PositionBaseDto.shape,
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

export type PositionDto = z.infer<typeof PositionDto>;
export type Position = PositionLiee<PositionDto>;

export const PlancherBasDto = z
	.object({
		reference,
		description,
		type: z.enum(TypePlancherBas).nullable().meta({ title: "Type" }),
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
		position: PositionDto.meta({ title: "Position" }),
		isolation: IsolationDto.meta({ title: "Isolation" }),
	})
	.superRefine(checkParoiOpaque)
	.meta({ title: "Plancher bas" });

export type PlancherBasDto = z.infer<typeof PlancherBasDto>;

export type PlancherBas = Override<PlancherBasDto, { position: Position }> & {
	_kind: typeof TypeParoi.plancher_bas;
};

export const parsePlancherBas = (
	val: PlancherBasDto,
	ctx: Context,
): PlancherBas => {
	parseParoiOpaque(val, ctx);

	return {
		...val,
		_kind: TypeParoi.plancher_bas,
		position: parsePosition(val.position, {
			...ctx,
			path: [...ctx.path, "position"],
		}),
	};
};

/**
 * Valide un plancher bas, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parsePlancherBasDto = (val: unknown): PlancherBasDto =>
	parseSchema(val, PlancherBasDto);
