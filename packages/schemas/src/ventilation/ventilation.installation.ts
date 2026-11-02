import * as z from "zod";
import { description, annee } from "../utils.js";
import { addIssue, ISSUE_CODES } from "../issues.js";
import type { Context } from "../context.js";

const TypeVentilationNaturelle = z.enum({
	ventilation_ouverture_fenetres: "ventilation_ouverture_fenetres",
	ventilation_entrees_air_hautes_basses:
		"ventilation_entrees_air_hautes_basses",
	ventilation_naturelle_conduit_entrees_air_hygroreglables:
		"ventilation_naturelle_conduit_entrees_air_hygroreglables",
	ventilation_naturelle_conduit: "ventilation_naturelle_conduit",
});

const TypeVentilationMecanique = z.enum({
	vmc_simple_flux_autoreglable: "vmc_simple_flux_autoreglable",
	vmc_simple_flux_hygroreglable_a: "vmc_simple_flux_hygroreglable_a",
	vmc_simple_flux_hygroreglable_gaz: "vmc_simple_flux_hygroreglable_gaz",
	vmc_simple_flux_hygroreglable_b: "vmc_simple_flux_hygroreglable_b",
	vmc_basse_pression_autoreglable: "vmc_basse_pression_autoreglable",
	vmc_basse_pression_hygroreglable_a: "vmc_basse_pression_hygroreglable_a",
	vmc_basse_pression_hygroreglable_b: "vmc_basse_pression_hygroreglable_b",
	vmc_double_flux: "vmc_double_flux",
	ventilation_hybride: "ventilation_hybride",
	ventilation_hybride_entrees_air_hygroreglables:
		"ventilation_hybride_entrees_air_hygroreglables",
	ventilation_mecanique_conduit: "ventilation_mecanique_conduit",
	ventilation_mecanique_insufflation: "ventilation_mecanique_insufflation",
	puits_climatique: "puits_climatique",
});

export const TypeVentilation = z
	.enum({
		...TypeVentilationNaturelle.enum,
		...TypeVentilationMecanique.enum,
	})
	.meta({ title: "Type de ventilation" });

export type TypeVentilation = z.infer<typeof TypeVentilation>;

const _InstallationSchema = z.object({
	description,
	type: TypeVentilation,
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
	surface: z
		.number()
		.positive()
		.meta({ title: "Surface couverte", unit: "m²" }),
	installation_collective: z
		.boolean()
		.meta({ title: "Installation collective" }),
	echangeur_thermique: z
		.boolean()
		.nullable()
		.meta({ title: "Présence d'un échangeur thermique" }),
});

const InstallationNaturelleSchema = _InstallationSchema
	.pick({ description: true, type: true, surface: true })
	.extend({ type: TypeVentilationNaturelle });

const InstallationVMCDoubleFluxSchema = _InstallationSchema.extend({
	type: TypeVentilation.extract([TypeVentilation.enum.vmc_double_flux]),
});

const InstallationPuitsClimatiqueSchema = _InstallationSchema.extend({
	type: TypeVentilation.extract([TypeVentilation.enum.puits_climatique]),
});

const InstallationAutresSchema = _InstallationSchema
	.omit({ echangeur_thermique: true })
	.extend({
		type: TypeVentilationMecanique.exclude([
			TypeVentilation.enum.vmc_double_flux,
			TypeVentilation.enum.puits_climatique,
		]),
	});

export const InstallationSchema = z
	.discriminatedUnion("type", [
		InstallationNaturelleSchema,
		InstallationVMCDoubleFluxSchema,
		InstallationPuitsClimatiqueSchema,
		InstallationAutresSchema,
	])
	.meta({ title: "Installation" });

type InstallationSchema = z.infer<typeof InstallationSchema>;

export type Installation = InstallationSchema;

export type InstallationNaturelle = z.infer<typeof InstallationNaturelleSchema>;

export type InstallationMecanique =
	| InstallationVMCDoubleFlux
	| InstallationPuitsClimatique
	| InstallationMecaniqueAutres;

export type InstallationVMCDoubleFlux = z.infer<
	typeof InstallationVMCDoubleFluxSchema
>;

export type InstallationPuitsClimatique = z.infer<
	typeof InstallationPuitsClimatiqueSchema
>;

export type InstallationMecaniqueAutres = z.infer<
	typeof InstallationAutresSchema
>;

export function isVentilationNaturelle(
	value: Installation,
): value is InstallationNaturelle {
	return (TypeVentilationNaturelle.options as TypeVentilation[]).includes(
		value.type,
	);
}
export function isVentilationMecanique(
	value: Installation,
): value is InstallationMecanique {
	return (TypeVentilationMecanique.options as TypeVentilation[]).includes(
		value.type,
	);
}

export function isVentilationVMCDoubleFlux(
	value: Installation,
): value is InstallationVMCDoubleFlux {
	return value.type === TypeVentilation.enum.vmc_double_flux;
}

export function isVentilationPuitsClimatique(
	value: Installation,
): value is InstallationPuitsClimatique {
	return value.type === TypeVentilation.enum.puits_climatique;
}

export function isVentilationMecaniqueAutres(
	value: Installation,
): value is InstallationMecaniqueAutres {
	return (
		isVentilationMecanique(value) &&
		!isVentilationPuitsClimatique(value) &&
		!isVentilationVMCDoubleFlux(value)
	);
}

/**
 * Règles :
 * - L'année d'installation d'une ventilation doit être supérieure ou égale à l'année de construction du bâtiment.
 * - L'année d'installation d'une ventilation doit être inférieure ou égale à l'année d'établissement du diagnostic.
 */
export const parseInstallation = (
	val: InstallationSchema,
	ctx: Context,
): Installation => {
	const { annee_construction, annee_etablissement, issues, path } = ctx;

	if (!isVentilationMecanique(val) || !val.annee_installation) return val;

	if (val.annee_installation < annee_construction) {
		addIssue({
			issues,
			path: [...path, "annee_installation"],
			message:
				"L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment",
			code: ISSUE_CODES.UNPROCESSABLE,
		});
	}
	if (val.annee_installation > annee_etablissement) {
		addIssue({
			issues,
			path: [...path, "annee_installation"],
			message:
				"L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic",
			code: ISSUE_CODES.UNPROCESSABLE,
		});
	}
	return val;
};
