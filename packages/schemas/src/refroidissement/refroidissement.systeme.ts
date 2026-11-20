import * as z from "zod";
import type { Context } from "../context.js";
import { ISSUE_CODES, ParseError, addIssue, bind } from "../issues.js";
import { reference, description } from "../common/common.js";

import {
	isGenerateurRefroidissement,
	type GenerateurRefroidissement,
} from "../generateur/generateur.js";

export const SystemeSchema = z
	.object({
		reference,
		description,
		reference_generateur: reference.meta({
			title: "Référence interne du générateur associé",
		}),
	})
	.meta({ title: "Système" });

export type SystemeSchema = z.infer<typeof SystemeSchema>;
export type Systeme = SystemeSchema & { generateur: GenerateurRefroidissement };

/**
 * Règles :
 * - Le générateur référencé doit exister dans la liste des générateurs du diagnostic.
 * - Le générateur référencé doit être un générateur de refroidissement.
 *
 * @throws {ParseError}
 */
export const parseSysteme = (val: SystemeSchema, ctx: Context): Systeme => {
	const { generateurs, issues, path } = ctx;

	const generateur = bind({
		entities: generateurs,
		reference: val.reference_generateur,
		issues,
		path: [...path, "reference_generateur"],
		message: "Le générateur référencé n'existe pas",
	});

	if (!isGenerateurRefroidissement(generateur)) {
		addIssue({
			issues,
			path: [...path, "reference_generateur"],
			message:
				"Le générateur référencé doit être un générateur de refroidissement",
			code: ISSUE_CODES.UNPROCESSABLE,
		});
		throw new ParseError();
	}

	return { ...val, generateur };
};
