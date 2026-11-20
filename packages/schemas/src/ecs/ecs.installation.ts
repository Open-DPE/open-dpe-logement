import * as z from "zod";
import type { Context } from "../context.js";
import { checkAnnee, parseAll } from "../issues.js";
import type { EnumValues, Override } from "../utils.js";
import { reference, description, annee } from "../common/common.js";

import { type Systeme, SystemeSchema, parseSysteme } from "./ecs.systeme.js";

export const UsageSolaire = {
	ecs: "ecs",
	chauffage_ecs: "chauffage_ecs",
} as const;

export const UsageSolaireSchema = z
	.enum(UsageSolaire)
	.meta({ title: "Usage solaire" });

export type UsageSolaire = EnumValues<typeof UsageSolaire>;

const SolaireThermiqueSchema = z.object({
	usage: UsageSolaireSchema,
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
	fecs: z
		.number()
		.gte(0)
		.lte(1)
		.nullable()
		.meta({ title: "Facteur de couverture solaire connu et justifié" }),
});

export type SolaireThermiqueSchema = z.infer<typeof SolaireThermiqueSchema>;
export type SolaireThermique = SolaireThermiqueSchema;

export const InstallationSchema = z
	.object({
		reference,
		description,
		surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
		solaire_thermique: SolaireThermiqueSchema.nullable().meta({
			title: "Solaire thermique",
		}),
		systemes: z.array(SystemeSchema).min(1).max(2).meta({ title: "Systèmes" }),
	})
	.meta({ title: "Installation" });

export type InstallationSchema = z.infer<typeof InstallationSchema>;

export type Installation = Override<
	InstallationSchema,
	{ systemes: Systeme[] }
>;

/**
 * Règles :
 * - L'année d'installation du solaire thermique doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année d'installation du solaire thermique doit être inférieure ou égale à l'année d'établissement du diagnostic
 *
 * @throws {ParseError}
 */
export const parseInstallation = (
	val: InstallationSchema,
	ctx: Context,
): Installation => {
	checkAnnee(val.solaire_thermique?.annee_installation ?? null, {
		...ctx,
		path: [...ctx.path, "solaire_thermique", "annee_installation"],
	});
	return {
		...val,
		systemes: parseAll(val.systemes, (systeme, index) =>
			parseSysteme(systeme, { ...ctx, path: [...ctx.path, "systemes", index] }),
		),
	};
};
