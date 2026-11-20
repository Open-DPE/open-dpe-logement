import * as z from "zod";
import type { Context } from "../context.js";
import { reference, description } from "../common/common.js";

import {
	ISSUE_CODES,
	ParseError,
	addIssue,
	bind,
	parseAll,
} from "../issues.js";

import {
	type ChaudiereCombustion,
	type PacHybride,
	type GenerateurInconnu,
	isChaudiereCombustion,
	isPacHybride,
	isGenerateurInconnu,
} from "../generateur/index.js";

export const CascadeSchema = z.object({
	reference,
	description,
	priorite: z.boolean().nullable().meta({ title: "Priorité" }),
	generateurs: z
		.array(reference)
		.min(2)
		.meta({
			title: "Générateurs",
			description:
				"Pour les cascades avec priorité et en l'absence d'information, le premier générateur de la liste le plus performant ou à défaut le plus puissant est considéré comme prioritaire",
		})
		.refine((val) => new Set(val).size === val.length),
});

export type CascadeSchema = z.infer<typeof CascadeSchema>;

export type Cascade = Omit<CascadeSchema, "generateurs"> & {
	generateurs: Array<ChaudiereCombustion | PacHybride | GenerateurInconnu>;
};

/**
 * Règles :
 * - Une cascade doit référencer un générateur de chauffage existant
 * - Une cascade doit référencer une chaudière à combustion ou une PAC hybride ou un générateur collectif inconnu
 * - Une cascade doit référencer des générateurs exclusivement individuels OU exclusivement collectifs
 *
 * @throws {ParseError}
 */
export const parseCascade = (val: CascadeSchema, ctx: Context): Cascade => {
	const { issues, path } = ctx;

	const generateurs = parseAll(val.generateurs, (reference, index) => {
		const generateur = bind({
			entities: ctx.generateurs,
			reference,
			issues,
			path: [...path, "generateurs", index],
			message: "Le générateur référencé n'existe pas",
		});

		if (
			!isChaudiereCombustion(generateur) &&
			!isPacHybride(generateur) &&
			!isGenerateurInconnu(generateur)
		) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "generateurs", index],
				message:
					"Le générateur référencé doit être une chaudière à combustion, une PAC hybride ou un générateur collectif inconnu",
			});
			throw new ParseError();
		}
		return generateur;
	});

	if (
		generateurs.some((g) => g.position.generateur_collectif) &&
		generateurs.some((g) => !g.position.generateur_collectif)
	) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "generateurs"],
			message:
				"Une cascade ne peut pas mélanger des générateurs collectifs et non collectifs",
		});
		throw new ParseError();
	}

	return { ...val, generateurs };
};

export const serializeCascade = (data: Cascade): CascadeSchema => ({
	...data,
	generateurs: data.generateurs.map((g) => g.reference),
});
