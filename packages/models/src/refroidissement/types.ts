import * as z from "zod";
import { Consommation } from "../common/types.js";
import { Generateur, GenerateurPerformance } from "./generateur/types.js";
import { Installation, InstallationPerformance } from "./installation/types.js";

const _Refroidissement = z.union([
	z.object({
		generateurs: z.array(Generateur).max(0),
		installations: z.array(Installation).max(0),
	}),
	z.object({
		generateurs: z.array(Generateur).min(1),
		installations: z.array(Installation).min(1),
	}),
]);

const refine = (val: Refroidissement, ctx: z.RefinementCtx) => {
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
					message: `Le générateur référencé par le système n'existe pas.`,
				});
			}
		});
	});
};

export const Refroidissement = _Refroidissement.superRefine(refine);

export const RefroidissementPerformance = z
	.intersection(
		_Refroidissement,
		z.object({
			data: z.object({
				consommations: z.array(Consommation),
				caux: z.number(),
				bfr: z.number(),
				as: z.number(),
				ai: z.number(),
				t: z.number(),
				cin: z.number(),
				ratio_couverture: z.number(),
				surface_thermique: z.number(),
			}),
			generateurs: z.array(GenerateurPerformance),
			installations: z.array(InstallationPerformance),
		}),
	)
	.superRefine(refine);

export type Refroidissement = z.infer<typeof Refroidissement>;
export type RefroidissementPerformance = z.infer<
	typeof RefroidissementPerformance
>;
