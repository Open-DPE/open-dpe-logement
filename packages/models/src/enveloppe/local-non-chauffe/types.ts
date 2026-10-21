import * as z from "zod";
import { id } from "../../common/types.js";
import { OrientationCardinale } from "../../common/enums.js";
import { TypeLocalNonChauffe } from "./enums.js";
import { Paroi, ParoiPerformance } from "./paroi/types.js";
import { Baie, BaiePerformance } from "./baie/types.js";

export const LocalNonChauffeBase = z.object({
	id,
	description: z.string(),
	type: TypeLocalNonChauffe,
	parois: z.array(Paroi),
	baies: z.array(Baie),
});

export const EspaceTamponSolarise = LocalNonChauffeBase.extend({
	type: TypeLocalNonChauffe.extract([
		TypeLocalNonChauffe.enum.espace_tampon_solarise,
	]),
	baies: z.array(Baie).min(1),
});

export const LocalNonChauffeAutre = LocalNonChauffeBase.extend({
	type: TypeLocalNonChauffe.exclude([
		TypeLocalNonChauffe.enum.espace_tampon_solarise,
	]),
});

const refine = (val: LocalNonChauffe, ctx: z.RefinementCtx) => {
	if (val.parois.length < 1 && val.baies.length < 1) {
		ctx.addIssue({
			code: "custom",
			message: "Un local non chauffé doit avoir au moins une paroi ou une baie",
		});
	}
};

const _LocalNonChauffe = z.union([EspaceTamponSolarise, LocalNonChauffeAutre]);

export const LocalNonChauffe = _LocalNonChauffe.superRefine(refine);

export const LocalNonChauffePerformance = z
	.intersection(
		LocalNonChauffe,
		z.object({
			parois: z.array(ParoiPerformance),
			baies: z.array(BaiePerformance),
			data: z.object({
				b: z.number(),
				aiu: z.number(),
				aue: z.number(),
				isolation_aiu: z.boolean(),
				isolation_aue: z.boolean(),
				uvue: z.number().nullable(),
				sse: z.number(),
				ssd: z.number(),
				sst: z.number(),
				orientations: z.array(OrientationCardinale),
				t: z.number(),
			}),
		}),
	)
	.superRefine(refine);

export type LocalNonChauffe = z.infer<typeof LocalNonChauffe>;
export type LocalNonChauffePerformance = z.infer<
	typeof LocalNonChauffePerformance
>;
export type LocalNonChauffeBase = z.infer<typeof LocalNonChauffeBase>;
export type EspaceTamponSolarise = z.infer<typeof EspaceTamponSolarise>;
export type LocalNonChauffeAutre = z.infer<typeof LocalNonChauffeAutre>;
