import * as z from "zod";
import { type Context, checkEntityExists } from "../parser.js";
import { type EnumValues, parseSchema } from "../utils.js";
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

export type Bouclage = EnumValues<typeof Bouclage>;

const ReseauDto = z.object({
	alimentation_contigue: z.boolean().meta({ title: "Alimentation contigüe" }),
	niveaux_desservis: z
		.number()
		.int()
		.min(1)
		.meta({ title: "Niveaux desservis" }),
	isolation: z.boolean().nullable().meta({ title: "Isolation" }),
	bouclage: z.enum(Bouclage).nullable().meta({ title: "Bouclage" }),
});

export type ReseauDto = z.infer<typeof ReseauDto>;
export type Reseau = ReseauDto;

export const SystemeDto = z
	.object({
		reference,
		description,
		reference_generateur: reference.meta({
			title: "Référence interne du générateur",
		}),
		reseau: ReseauDto.meta({ title: "Réseau" }),
	})
	.meta({ title: "Système" });

export type SystemeDto = z.infer<typeof SystemeDto>;

export type Systeme<G extends GenerateurEcs = GenerateurEcs> = SystemeDto & {
	generateur: G;
};

/**
 * @assert référence du générateur pointe vers un générateur existant
 * @assert générateur référencé avec usage eau chaude sanitaire
 */
export const parseSysteme = (val: SystemeDto, ctx: Context): Systeme => {
	const generateur = checkEntityExists(
		val.reference_generateur,
		ctx.payload.generateurs,
		{
			...ctx,
			path: [...ctx.path, "reference_generateur"],
		},
	);

	if (!generateur) return z.NEVER;

	if (!isGenerateurEcs(generateur)) {
		ctx.addIssue({
			code: "custom",
			path: [...ctx.path, "reference_generateur"],
			message: "générateur référencé sans usage eau chaude sanitaire",
		});
		return z.NEVER;
	}

	return { ...val, generateur };
};

/**
 * Valide un système d'eau chaude sanitaire, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseSystemeDto = (val: unknown): SystemeDto =>
	parseSchema(val, SystemeDto);
