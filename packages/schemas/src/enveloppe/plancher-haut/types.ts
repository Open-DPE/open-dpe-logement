import * as z from "zod";
import { id } from "../../common/types.js";
import { InertieParoi } from "../common/enums.js";
import { Isolation, Position } from "../common/types.js";
import { ConfigurationPlancherHaut, TypePlancherHaut } from "./enums.js";

const _PlancherHaut = z.object({
	id,
	description: z.string(),
	configuration: ConfigurationPlancherHaut,
	type: TypePlancherHaut.nullable(),
	inertie: InertieParoi.nullable(),
	annee_construction: z.number().int().nullable(),
	annee_renovation: z.number().int().nullable(),
	u0: z.number().positive().nullable(),
	u: z.number().positive().nullable(),
	position: Position,
	isolation: Isolation,
});

const refine = (val: PlancherHaut, ctx: z.RefinementCtx) => {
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

export const PlancherHaut = _PlancherHaut.superRefine(refine);

export const PlancherHautPerformance = _PlancherHaut
	.extend({
		data: z.object({
			sdep: z.number(),
			b: z.number(),
			dp: z.number(),
			u: z.number(),
			u0: z.number(),
			aiu: z.number().nullable(),
			isolation_aiu: z.boolean().nullable(),
		}),
	})
	.superRefine(refine);

export type PlancherHaut = z.infer<typeof PlancherHaut>;
export type PlancherHautPerformance = z.infer<typeof PlancherHautPerformance>;
