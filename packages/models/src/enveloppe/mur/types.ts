import * as z from "zod";
import { id } from "../../common/types.js";
import { InertieParoi } from "../common/enums.js";
import { Isolation, Position } from "../common/types.js";
import { Materiau, Doublage } from "./enums.js";

export const Composant = z.object({
	materiau: Materiau,
	epaisseur: z.number().positive(),
	materiau_ancien: z.boolean(),
	u0: z.number().positive().nullable(),
});

export const ComposantPerformance = Composant.extend({
	data: z.object({ u0: z.number() }),
});

const _Mur = z.object({
	id,
	description: z.string(),
	composants: z.array(Composant),
	doublage: Doublage.nullable(),
	enduit_isolant: z.boolean().nullable(),
	inertie: InertieParoi.nullable(),
	annee_construction: z.number().int().nullable(),
	annee_renovation: z.number().int().nullable(),
	u0: z.number().positive().nullable(),
	u: z.number().positive().nullable(),
	position: Position,
	isolation: Isolation,
});

const refine = (val: Mur, ctx: z.RefinementCtx) => {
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

export const Mur = _Mur.superRefine(refine);

export const MurPerformance = _Mur
	.extend({
		composants: z.array(ComposantPerformance),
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

export type Mur = z.infer<typeof Mur>;
export type MurPerformance = z.infer<typeof MurPerformance>;
export type Composant = z.infer<typeof Composant>;
