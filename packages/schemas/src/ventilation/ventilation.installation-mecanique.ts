import * as z from "zod";
import type { EnumValues } from "../utils.js";
import { reference, description, annee } from "../common/common.js";
import type { Installation } from "./ventilation.installation.js";

export const TypeVentilationMecanique = {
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
} as const;

export type TypeVentilationMecanique = EnumValues<typeof TypeVentilationMecanique>;

const InstallationBaseSchema = z.object({
	reference,
	description,
	type: z.enum(TypeVentilationMecanique).meta({ title: "Type de ventilation" }),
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

const VMCDoubleFluxSchema = InstallationBaseSchema.extend({
	type: InstallationBaseSchema.shape.type.extract([
		TypeVentilationMecanique.vmc_double_flux,
	]),
}).meta({ title: "VMC double flux" });

export type VMCDoubleFluxSchema = z.infer<typeof VMCDoubleFluxSchema>;
export type VMCDoubleFlux = VMCDoubleFluxSchema;

const PuitsClimatiqueSchema = InstallationBaseSchema.extend({
	type: InstallationBaseSchema.shape.type.extract([
		TypeVentilationMecanique.puits_climatique,
	]),
}).meta({ title: "Puits climatique" });

export type PuitsClimatiqueSchema = z.infer<typeof PuitsClimatiqueSchema>;
export type PuitsClimatique = PuitsClimatiqueSchema;

const AutreInstallationMecaniqueSchema = InstallationBaseSchema.omit({
	echangeur_thermique: true,
})
	.extend({
		type: z
			.enum(TypeVentilationMecanique)
			.exclude([
				TypeVentilationMecanique.vmc_double_flux,
				TypeVentilationMecanique.puits_climatique,
			]),
	})
	.meta({ title: "Autre installation mécanique" });

export type AutreInstallationMecaniqueSchema = z.infer<
	typeof AutreInstallationMecaniqueSchema
>;
export type AutreInstallationMecanique = AutreInstallationMecaniqueSchema;

export const InstallationMecaniqueSchema = z
	.discriminatedUnion("type", [
		VMCDoubleFluxSchema,
		PuitsClimatiqueSchema,
		AutreInstallationMecaniqueSchema,
	])
	.meta({ title: "Installation mécanique" });

export type InstallationMecaniqueSchema = z.infer<
	typeof InstallationMecaniqueSchema
>;
export type InstallationMecanique = InstallationMecaniqueSchema;

export const isVMCDoubleFlux = (value: Installation): value is VMCDoubleFlux =>
	value.type === TypeVentilationMecanique.vmc_double_flux;

export const isPuitsClimatique = (
	value: Installation,
): value is PuitsClimatique =>
	value.type === TypeVentilationMecanique.puits_climatique;

export const isAutreInstallationMecanique = (
	value: Installation,
): value is AutreInstallationMecanique =>
	value.type === TypeVentilationMecanique.vmc_simple_flux_autoreglable ||
	value.type === TypeVentilationMecanique.vmc_simple_flux_hygroreglable_a ||
	value.type === TypeVentilationMecanique.vmc_simple_flux_hygroreglable_gaz ||
	value.type === TypeVentilationMecanique.vmc_simple_flux_hygroreglable_b ||
	value.type === TypeVentilationMecanique.vmc_basse_pression_autoreglable ||
	value.type === TypeVentilationMecanique.vmc_basse_pression_hygroreglable_a ||
	value.type === TypeVentilationMecanique.vmc_basse_pression_hygroreglable_b ||
	value.type === TypeVentilationMecanique.ventilation_hybride ||
	value.type ===
		TypeVentilationMecanique.ventilation_hybride_entrees_air_hygroreglables ||
	value.type === TypeVentilationMecanique.ventilation_mecanique_conduit ||
	value.type === TypeVentilationMecanique.ventilation_mecanique_insufflation;
