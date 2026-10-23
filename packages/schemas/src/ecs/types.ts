import * as z from "zod";
import { Consommation } from "../common/types.js";
import { Generateur, GenerateurPerformance } from "./generateur/types.js";
import { Installation, InstallationPerformance } from "./installation/types.js";

const _Ecs = z.object({
	generateurs: z.array(Generateur).min(1),
	installations: z.array(Installation).min(1),
});

const refine = (val: Ecs, ctx: z.RefinementCtx) => {
	val.installations.forEach((installation, installationIndex) => {
		installation.systemes.forEach((systeme, systemeIndex) => {
			if (!val.generateurs.some((g) => g.id === systeme.generateur_id)) {
				ctx.addIssue({
					code: "custom",
					path: [
						"installations",
						installationIndex,
						"systemes",
						systemeIndex,
						"generateur_id",
					],
					message: `Le générateur référencé par le système de l'installation n'existe pas.`,
				});
			}
		});
	});
};

export const Ecs = _Ecs.superRefine(refine);

export const EcsPerformance = _Ecs
	.extend({
		generateurs: z.array(GenerateurPerformance).min(1),
		installations: z.array(InstallationPerformance).min(1),
		data: z.object({
			consommations: z.array(Consommation),
			becs: z.number(),
			nmax: z.number(),
			nadeq: z.number(),
			surface: z.number(),
			qgw: z.number(),
			qgw_rec: z.number(),
			qgen: z.number(),
			qgen_rec: z.number(),
			qdw: z.number(),
			qdw_rec: z.number(),
			qdw_ind_vc: z.number(),
			qdw_col_vc: z.number(),
			qdw_col_hvc: z.number(),
		}),
	})
	.superRefine(refine);

export type Ecs = z.infer<typeof Ecs>;
export type EcsPerformance = z.infer<typeof EcsPerformance>;
