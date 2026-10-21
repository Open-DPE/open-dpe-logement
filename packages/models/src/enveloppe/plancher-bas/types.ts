import * as z from "zod";
import { id, non_applicable } from "../../common/types.js";
import { Mitoyennete, InertieParoi } from "../common/enums.js";
import { TypePlancherBas } from "./enums.js";

import {
	Position as _Position,
	PositionBase as _PositionBase,
	Isolation,
} from "../common/types.js";

export const PositionBase = _PositionBase.extend({
	surface_ue: z.number().positive().nullable(),
	perimetre_ue: z.number().positive().nullable(),
});

export const PositionTerrePlein = z.intersection(
	PositionBase.extend({
		mitoyennete: Mitoyennete.extract([
			Mitoyennete.enum.vide_sanitaire,
			Mitoyennete.enum.terre_plein,
			Mitoyennete.enum.sous_sol_non_chauffe,
		]),
		local_non_chauffe_id: non_applicable,
		surface_ue: z.number().positive(),
		perimetre_ue: z.number().positive(),
	}),
	_Position,
);

export const PositionAutres = z.intersection(
	PositionBase.extend({
		mitoyennete: Mitoyennete.exclude([
			Mitoyennete.enum.vide_sanitaire,
			Mitoyennete.enum.terre_plein,
			Mitoyennete.enum.sous_sol_non_chauffe,
		]),
		surface_ue: non_applicable,
		perimetre_ue: non_applicable,
	}),
	_Position,
);

export const Position = z.union([PositionTerrePlein, PositionAutres]);

const refine = (val: PlancherBas, ctx: z.RefinementCtx) => {
	if (
		val.annee_construction &&
		val.annee_renovation &&
		val.annee_renovation < val.annee_construction
	) {
		ctx.addIssue({
			code: "custom",
			path: ["annee_renovation"],
			message: `L'année de rénovation ne peut pas être antérieure à l'année de construction.`,
		});
	}
	if (
		val.annee_construction &&
		val.isolation.annee_installation &&
		val.isolation.annee_installation < val.annee_construction
	) {
		ctx.addIssue({
			code: "custom",
			path: ["isolation", "annee_installation"],
			message: `L'année d'installation de l'isolation ne peut pas être antérieure à l'année de construction.`,
		});
	}
};

const _PlancherBas = z.object({
	id,
	description: z.string(),
	type: TypePlancherBas.nullable(),
	inertie: InertieParoi.nullable(),
	annee_construction: z.number().int().nullable(),
	annee_renovation: z.number().int().nullable(),
	u0: z.number().positive().nullable(),
	u: z.number().positive().nullable(),
	position: Position,
	isolation: Isolation,
});

export const PlancherBas = _PlancherBas.superRefine(refine);

export const PlancherBasPerformance = _PlancherBas
	.extend({
		data: z.object({
			sdep: z.number(),
			b: z.number(),
			dp: z.number(),
			u: z.number(),
			uint: z.number(),
			u0: z.number(),
			aiu: z.number().nullable(),
			isolation_aiu: z.boolean().nullable(),
		}),
	})
	.superRefine(refine);

export type PlancherBas = z.infer<typeof PlancherBas>;
export type PlancherBasPerformance = z.infer<typeof PlancherBasPerformance>;
export type Position = z.infer<typeof Position>;
export type PositionBase = z.infer<typeof PositionBase>;
export type PositionTerrePlein = z.infer<typeof PositionTerrePlein>;
export type PositionAutres = z.infer<typeof PositionAutres>;
