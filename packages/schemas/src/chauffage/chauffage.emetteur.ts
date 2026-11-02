import * as z from "zod";
import { reference, description, annee } from "../utils.js";
import { addIssue, ISSUE_CODES } from "../issues.js";
import type { Context } from "../context.js";

export const TypeEmetteur = z
	.enum({
		plancher_chauffant: "plancher_chauffant",
		plafond_chauffant: "plafond_chauffant",
		radiateur_monotube: "radiateur_monotube",
		radiateur_bitube: "radiateur_bitube",
		radiateur: "radiateur",
		autres: "autres",
	})
	.meta({ title: "Type d'émetteur" });

export type TypeEmetteur = z.infer<typeof TypeEmetteur>;

export const TemperatureDistribution = z
	.enum({
		basse: "basse",
		moyenne: "moyenne",
		haute: "haute",
	})
	.meta({ title: "Température de distribution" });

export type TemperatureDistribution = z.infer<typeof TemperatureDistribution>;

export const EmetteurSchema = z
	.object({
		reference,
		description,
		type: TypeEmetteur,
		temperature_distribution: TemperatureDistribution.nullable(),
		annee_installation: annee
			.nullable()
			.meta({ title: "Année d'installation" }),
		robinet_thermostatique: z
			.boolean()
			.meta({ title: "Présence de robinet thermostatique" }),
	})
	.meta({ title: "Émetteur" });

type EmetteurSchema = z.infer<typeof EmetteurSchema>;

export type Emetteur = EmetteurSchema;

/**
 * Règles :
 * - L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic
 */
export const parseEmetteur = (val: EmetteurSchema, ctx: Context): Emetteur => {
	const { annee_construction, annee_etablissement, issues, path } = ctx;

	if (val.annee_installation !== null) {
		if (val.annee_installation < annee_construction) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "annee_installation"],
				message:
					"L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment",
			});
		}
		if (val.annee_installation > annee_etablissement) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "annee_installation"],
				message:
					"L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic",
			});
		}
	}
	return val;
};
