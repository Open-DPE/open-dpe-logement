import * as z from "zod";
import type { Context } from "../context.js";
import { checkAnnee } from "../issues.js";
import type { EnumValues } from "../utils.js";
import { reference, description, annee } from "../common/common.js";

export const TypeEmetteur = {
	plancher_chauffant: "plancher_chauffant",
	plafond_chauffant: "plafond_chauffant",
	radiateur_monotube: "radiateur_monotube",
	radiateur_bitube: "radiateur_bitube",
	radiateur: "radiateur",
	autres: "autres",
} as const;

export const TypeEmetteurSchema = z
	.enum(TypeEmetteur)
	.meta({ title: "Type d'émetteur" });

export type TypeEmetteur = EnumValues<typeof TypeEmetteur>;

export const TemperatureDistribution = {
	basse: "basse",
	moyenne: "moyenne",
	haute: "haute",
} as const;

export const TemperatureDistributionSchema = z
	.enum(TemperatureDistribution)
	.meta({ title: "Température de distribution" });

export type TemperatureDistribution = EnumValues<
	typeof TemperatureDistribution
>;

export const _EmetteurSchema = z
	.object({
		reference,
		description,
		type: TypeEmetteurSchema,
		temperature_distribution: TemperatureDistributionSchema.nullable(),
		annee_installation: annee
			.nullable()
			.meta({ title: "Année d'installation" }),
		robinet_thermostatique: z
			.boolean()
			.meta({ title: "Présence de robinet thermostatique" }),
	})
	.meta({ title: "Émetteur" });

const RadiateurSchema = _EmetteurSchema.extend({
	type: TypeEmetteurSchema.extract([
		TypeEmetteur.radiateur,
		TypeEmetteur.radiateur_bitube,
		TypeEmetteur.radiateur_monotube,
	]),
});

export type RadiateurSchema = z.infer<typeof RadiateurSchema>;
export type Radiateur = RadiateurSchema;

const PlancherChauffantSchema = _EmetteurSchema
	.omit({ robinet_thermostatique: true })
	.extend({
		type: TypeEmetteurSchema.extract([TypeEmetteur.plancher_chauffant]),
	});

export type PlancherChauffantSchema = z.infer<typeof PlancherChauffantSchema>;
export type PlancherChauffant = PlancherChauffantSchema;

const PlafondChauffantSchema = _EmetteurSchema
	.omit({ robinet_thermostatique: true })
	.extend({
		type: TypeEmetteurSchema.extract([TypeEmetteur.plafond_chauffant]),
	});

export type PlafondChauffantSchema = z.infer<typeof PlafondChauffantSchema>;
export type PlafondChauffant = PlafondChauffantSchema;

const AutreEmetteurSchema = _EmetteurSchema
	.omit({ robinet_thermostatique: true })
	.extend({
		type: TypeEmetteurSchema.extract([TypeEmetteur.autres]),
	});

export type AutreEmetteurSchema = z.infer<typeof AutreEmetteurSchema>;
export type AutreEmetteur = AutreEmetteurSchema;

export const EmetteurSchema = z.discriminatedUnion("type", [
	RadiateurSchema,
	PlancherChauffantSchema,
	PlafondChauffantSchema,
	AutreEmetteurSchema,
]);

export type EmetteurSchema = z.infer<typeof EmetteurSchema>;
export type Emetteur = EmetteurSchema;

export const isRadiateur = (value: Emetteur): value is Radiateur =>
	value.type === TypeEmetteur.radiateur ||
	value.type === TypeEmetteur.radiateur_bitube ||
	value.type === TypeEmetteur.radiateur_monotube;

export const isPlancherChauffant = (
	value: Emetteur,
): value is PlancherChauffant => value.type === TypeEmetteur.plancher_chauffant;

export const isPlafondChauffant = (
	value: Emetteur,
): value is PlafondChauffant => value.type === TypeEmetteur.plafond_chauffant;

export const isAutreEmetteur = (value: Emetteur): value is AutreEmetteur =>
	value.type === TypeEmetteur.autres;

/**
 * Règles :
 * - L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic
 */
export const parseEmetteur = (val: EmetteurSchema, ctx: Context): Emetteur => {
	checkAnnee(val.annee_installation, {
		...ctx,
		path: [...ctx.path, "annee_installation"],
	});
	return val;
};
