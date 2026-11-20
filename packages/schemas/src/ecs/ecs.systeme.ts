import * as z from "zod";
import type { Context } from "../context.js";
import { ISSUE_CODES, ParseError, addIssue, bind } from "../issues.js";
import type { EnumValues } from "../utils.js";
import { reference, description } from "../common/common.js";

import {
	type GenerateurEcs,
	isGenerateurEcs,
} from "../generateur/generateur.js";

export const Bouclage = {
	non_boucle: "non_boucle",
	boucle: "boucle",
	trace: "trace",
} as const;

export const BouclageSchema = z.enum(Bouclage).meta({ title: "Bouclage" });

export type Bouclage = EnumValues<typeof Bouclage>;

const ReseauSchema = z.object({
	alimentation_contigue: z.boolean().meta({ title: "Alimentation contigüe" }),
	niveaux_desservis: z
		.number()
		.int()
		.min(1)
		.meta({ title: "Niveaux desservis" }),
	isolation: z.boolean().nullable().meta({ title: "Isolation" }),
	bouclage: BouclageSchema.nullable(),
});

export type ReseauSchema = z.infer<typeof ReseauSchema>;
export type Reseau = ReseauSchema;

export const SystemeSchema = z
	.object({
		reference,
		description,
		reference_generateur: reference.meta({
			title: "Référence interne du générateur",
		}),
		reseau: ReseauSchema.meta({ title: "Réseau" }),
	})
	.meta({ title: "Système" });

export type SystemeSchema = z.infer<typeof SystemeSchema>;

export type Systeme = SystemeSchema & { generateur: GenerateurEcs };

/**
 * Règles :
 * - Le générateur référencé doit correspondre à un générateur déclaré
 * - Le générateur référencé doit être un générateur ECS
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

	if (!isGenerateurEcs(generateur)) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "reference_generateur"],
			message: "Le générateur référencé doit être un générateur ECS",
		});
		throw new ParseError();
	}

	return { ...val, generateur };
};
