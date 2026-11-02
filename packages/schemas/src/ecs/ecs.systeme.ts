import * as z from "zod";
import { reference, description } from "../utils.js";
import { ISSUE_CODES, ParseError, addIssue, bind } from "../issues.js";
import type { Context } from "../context.js";

import {
	type GenerateurEcs,
	isGenerateurEcs,
} from "../diagnostic/diagnostic.generateur.js";

export const Bouclage = z
	.enum({
		non_boucle: "non_boucle",
		boucle: "boucle",
		trace: "trace",
	})
	.meta({ title: "Bouclage" });

export type Bouclage = z.infer<typeof Bouclage>;

const ReseauSchema = z.object({
	alimentation_contigue: z.boolean().meta({ title: "Alimentation contigüe" }),
	niveaux_desservis: z
		.number()
		.int()
		.min(1)
		.meta({ title: "Niveaux desservis" }),
	isolation: z.boolean().nullable().meta({ title: "Isolation" }),
	bouclage: Bouclage.nullable(),
});

/**
 * Stockage indépendant du générateur (ballon tampon)
 */
const StockageSchema = z.object({
	volume: z.number().positive().meta({ title: "Volume", unit: "L" }),
	volume_chauffe: z
		.boolean()
		.meta({ title: "Position à l'intérieur du volume chauffé" }),
});

export const SystemeSchema = z
	.object({
		description,
		reference_generateur: reference.meta({
			title: "Référence interne du générateur",
		}),
		reseau: ReseauSchema.meta({ title: "Réseau" }),
		stockage: StockageSchema.nullable().meta({ title: "Stockage" }),
	})
	.meta({ title: "Système" });

type SystemeSchema = z.infer<typeof SystemeSchema>;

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
