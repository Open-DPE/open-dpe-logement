import * as z from "zod";
import { parseSchema } from "../utils.js";
import {
	type Context,
	checkEntityExists,
	checkUniqueItems,
} from "../parser.js";
import { reference, description } from "../common/common.js";

import {
	type ChaudiereCombustion,
	type PacHybride,
	type GenerateurInconnu,
	isGenerateurChauffage,
	isChaudiereCombustion,
	isPacHybride,
	isGenerateurInconnu,
} from "../generateur/index.js";

export const CascadeDto = z.object({
	reference,
	description,
	priorite: z.boolean().nullable().meta({ title: "Priorité" }),
	generateurs: z
		.array(reference)
		.min(2)
		.superRefine(checkUniqueItems((item: string) => item))
		.meta({
			title: "Générateurs",
			description:
				"Pour les cascades avec priorité et en l'absence d'information, le premier générateur de la liste le plus performant ou à défaut le plus puissant est considéré comme prioritaire",
		}),
});

export type CascadeDto = z.infer<typeof CascadeDto>;
export type Cascade = Omit<CascadeDto, "generateurs"> & {
	generateurs: Array<ChaudiereCombustion | PacHybride | GenerateurInconnu>;
};

/**
 * @assert références des générateurs pointent vers des générateurs existants
 * @assert générateurs référencés avec usage chauffage
 * @assert générateurs référencés compatibles avec une cascade (chaudière à combustion, PAC hybride ou générateur inconnu)
 * @assert générateurs référencés exclusivement individuels ou exclusivement collectifs
 */
export const parseCascade = (val: CascadeDto, ctx: Context): Cascade => {
	let success: boolean = true;

	const generateurs = val.generateurs.map((reference, index) => {
		const generateur = checkEntityExists(reference, ctx.payload.generateurs, {
			...ctx,
			path: [...ctx.path, "generateurs", index],
		});

		if (!generateur) {
			success = false;
			return z.NEVER;
		}

		if (!isGenerateurChauffage(generateur)) {
			ctx.addIssue({
				code: "custom",
				path: [...ctx.path, "generateurs", index],
				message: "générateur référencé sans usage chauffage",
			});
			success = false;
			return z.NEVER;
		}

		if (
			!isChaudiereCombustion(generateur) &&
			!isPacHybride(generateur) &&
			!isGenerateurInconnu(generateur)
		) {
			ctx.addIssue({
				code: "custom",
				path: [...ctx.path, "generateurs", index],
				message: "générateur référencé incompatible avec une cascade",
			});
			success = false;
			return z.NEVER;
		}

		return generateur;
	});

	if (!success) return z.NEVER;

	if (
		generateurs.some((g) => g.position.generateur_collectif) &&
		generateurs.some((g) => !g.position.generateur_collectif)
	) {
		ctx.addIssue({
			code: "custom",
			path: [...ctx.path, "generateurs"],
			message: "générateurs référencés individuels et collectifs",
		});
	}

	return { ...val, generateurs };
};

/**
 * Valide une cascade de générateurs, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseCascadeDto = (val: unknown): CascadeDto =>
	parseSchema(val, CascadeDto);
