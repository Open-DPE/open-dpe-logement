import * as z from "zod";
import type { Context } from "../context.js";
import { checkAnnee, parseAll } from "../issues.js";
import type { EnumValues, Override } from "../utils.js";
import { reference, description, annee } from "../common/common.js";
import { type Emetteur } from "./chauffage.emetteur.js";

import {
	type Systeme,
	SystemeSchema,
	parseSysteme,
} from "./chauffage.systeme.js";

export const TypeRegulation = {
	absent: "absent",
	sans_detection_presence: "sans_detection_presence",
	avec_detection_presence: "avec_detection_presence",
} as const;

export const TypeRegulationSchema = z
	.enum(TypeRegulation)
	.meta({ title: "Type de régulation zonale" });

export type TypeRegulation = EnumValues<typeof TypeRegulation>;

export const TypeProgrammation = {
	absent: "absent",
	central_sans_minimum_temperature: "central_sans_minimum_temperature",
	central_avec_minimum_temperature: "central_avec_minimum_temperature",
} as const;

export const TypeProgrammationSchema = z
	.enum(TypeProgrammation)
	.meta({ title: "Type de programmation centrale" });

export type TypeProgrammation = EnumValues<typeof TypeProgrammation>;

export const UsageSolaire = {
	chauffage: "chauffage",
	chauffage_ecs: "chauffage_ecs",
} as const;

export const UsageSolaireSchema = z
	.enum(UsageSolaire)
	.meta({ title: "Usage solaire" });

export type UsageSolaire = EnumValues<typeof UsageSolaire>;

const SolaireThermiqueSchema = z.object({
	usage: UsageSolaireSchema,
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
	fch: z
		.number()
		.min(0)
		.max(1)
		.nullable()
		.meta({ title: "Facteur de couverture solaire connu et justifié" }),
});

export type SolaireThermiqueSchema = z.infer<typeof SolaireThermiqueSchema>;

export const InstallationSchema = z
	.object({
		reference,
		description,
		surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
		regulation: TypeRegulationSchema,
		programmation: TypeProgrammationSchema,
		comptage_individuel: z.boolean().meta({ title: "Comptage individuel" }),
		solaire_thermique: SolaireThermiqueSchema.nullable().meta({
			title: "Solaire thermique",
		}),
		systemes: z.array(SystemeSchema).min(1).meta({ title: "Systèmes" }),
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
	ctx: Context & { emetteurs: readonly Emetteur[] },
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
