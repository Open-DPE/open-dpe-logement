import * as z from "zod";
import { type Override, description, annee } from "../utils.js";
import { parseAll } from "../issues.js";
import type { Context } from "../context.js";
import { type Emetteur } from "./chauffage.emetteur.js";

import {
	type Systeme,
	SystemeSchema,
	parseSysteme,
} from "./chauffage.systeme.js";

export const UsageSolaire = z
	.enum({
		chauffage: "chauffage",
		chauffage_ecs: "chauffage_ecs",
	})
	.meta({ title: "Usage solaire" });

export type UsageSolaire = z.infer<typeof UsageSolaire>;

const SolaireThermiqueSchema = z.object({
	usage: UsageSolaire,
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
	fch: z
		.number()
		.min(0)
		.max(1)
		.nullable()
		.meta({ title: "Facteur de couverture solaire connu et justifié" }),
});

export const InstallationSchema = z
	.object({
		description,
		surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
		comptage_individuel: z.boolean().meta({ title: "Comptage individuel" }),
		solaire_thermique: SolaireThermiqueSchema.nullable().meta({
			title: "Solaire thermique",
		}),
		systemes: z.array(SystemeSchema).min(1).meta({ title: "Systèmes" }),
	})
	.meta({ title: "Installation" });

type InstallationSchema = z.infer<typeof InstallationSchema>;

export type Installation = Override<
	InstallationSchema,
	{
		systemes: Systeme[];
	}
>;

/**
 * @throws {ParseError}
 */
export const parseInstallation = (
	val: InstallationSchema,
	ctx: Context & { emetteurs: readonly Emetteur[] },
): Installation => ({
	...val,
	systemes: parseAll(val.systemes, (systeme, index) =>
		parseSysteme(systeme, { ...ctx, path: [...ctx.path, "systemes", index] }),
	),
});
