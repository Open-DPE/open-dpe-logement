import * as z from "zod";
import { id } from "../../common/types.js";

const _Cascade = z.object({
	id,
	description: z.string(),
	priorite: z.boolean().nullable(),
	generateurs: z.array(id).min(2),
});

const refine = (val: Cascade, ctx: z.RefinementCtx) => {
	if (new Set(val.generateurs).size !== val.generateurs.length) {
		ctx.addIssue({
			code: "custom",
			path: ["generateurs"],
			message: "Tous les générateurs doivent être uniques",
		});
	}
};

export const Cascade = _Cascade.superRefine(refine);

export const CascadePerformance = _Cascade
	.extend({
		pn: z.number(),
		pn1: z.number(),
		pn2: z.number(),
		prel1: z.number(),
		prel2: z.number(),
	})
	.superRefine(refine);

export type Cascade = z.infer<typeof Cascade>;
export type CascadePerformance = z.infer<typeof CascadePerformance>;
