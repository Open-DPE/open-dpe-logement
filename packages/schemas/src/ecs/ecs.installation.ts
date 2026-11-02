import * as z from "zod";
import { type Override, description, annee } from "../utils.js";
import { ISSUE_CODES, addIssue, parseAll } from "../issues.js";
import type { Context } from "../context.js";
import { type Systeme, SystemeSchema, parseSysteme } from "./ecs.systeme.js";

export const UsageSolaire = z
	.enum({
		ecs: "ecs",
		chauffage_ecs: "chauffage_ecs",
	})
	.meta({ title: "Usage solaire" });

export type UsageSolaire = z.infer<typeof UsageSolaire>;

const SolaireThermiqueSchema = z.object({
	usage: UsageSolaire,
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
	fecs: z
		.number()
		.gte(0)
		.lte(1)
		.nullable()
		.meta({ title: "Facteur de couverture solaire connu et justifié" }),
});

export const InstallationSchema = z
	.object({
		description,
		surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
		solaire_thermique: SolaireThermiqueSchema.nullable().meta({
			title: "Solaire thermique",
		}),
		systemes: z.array(SystemeSchema).min(1).max(2).meta({ title: "Systèmes" }),
	})
	.meta({ title: "Installation" });

type InstallationSchema = z.infer<typeof InstallationSchema>;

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
	const { annee_construction, annee_etablissement, issues, path } = ctx;
	const annee_installation = val.solaire_thermique?.annee_installation ?? null;

	if (annee_installation !== null) {
		if (annee_installation < annee_construction) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "solaire_thermique", "annee_installation"],
				message:
					"L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment",
			});
		}
		if (annee_installation > annee_etablissement) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "solaire_thermique", "annee_installation"],
				message:
					"L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic",
			});
		}
	}

	return {
		...val,
		systemes: parseAll(val.systemes, (systeme, index) =>
			parseSysteme(systeme, { ...ctx, path: [...path, "systemes", index] }),
		),
	};
};
