import * as z from "zod";
import { type Context, checkEntityExists } from "../parser.js";
import { reference, description } from "../common/common.js";

import {
	isGenerateurRefroidissement,
	type GenerateurRefroidissement,
} from "../generateur/generateur.js";

export const SystemeDto = z
	.object({
		reference,
		description,
		reference_generateur: reference.meta({
			title: "Référence interne du générateur associé",
		}),
	})
	.meta({ title: "Système" });

export type SystemeDto = z.infer<typeof SystemeDto>;
export type Systeme = SystemeDto & { generateur: GenerateurRefroidissement };

/**
 * @assert référence du générateur pointe vers un générateur existant
 * @assert générateur référencé avec usage refroidissement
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

	if (!isGenerateurRefroidissement(generateur)) {
		ctx.addIssue({
			code: "custom",
			path: [...ctx.path, "reference_generateur"],
			message: "générateur référencé sans usage refroidissement",
		});
		return z.NEVER;
	}

	return { ...val, generateur };
};
