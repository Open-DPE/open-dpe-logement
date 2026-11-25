import * as z from "zod";
import type { EnumValues } from "../utils.js";
import { reference, description, annee } from "../common/common.js";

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

export type TypeVentilationMecanique = EnumValues<
	typeof TypeVentilationMecanique
>;

const InstallationBaseDto = z.object({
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

const VMCDoubleFluxDto = InstallationBaseDto.extend({
	type: InstallationBaseDto.shape.type.extract([
		TypeVentilationMecanique.vmc_double_flux,
	]),
}).meta({ title: "VMC double flux" });

export type VMCDoubleFluxDto = z.infer<typeof VMCDoubleFluxDto>;
export type VMCDoubleFlux = VMCDoubleFluxDto;

const PuitsClimatiqueDto = InstallationBaseDto.extend({
	type: InstallationBaseDto.shape.type.extract([
		TypeVentilationMecanique.puits_climatique,
	]),
}).meta({ title: "Puits climatique" });

export type PuitsClimatiqueDto = z.infer<typeof PuitsClimatiqueDto>;
export type PuitsClimatique = PuitsClimatiqueDto;

const AutreInstallationMecaniqueDto = InstallationBaseDto.omit({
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

export type AutreInstallationMecaniqueDto = z.infer<
	typeof AutreInstallationMecaniqueDto
>;
export type AutreInstallationMecanique = AutreInstallationMecaniqueDto;

export const InstallationMecaniqueDto = z
	.discriminatedUnion("type", [
		VMCDoubleFluxDto,
		PuitsClimatiqueDto,
		AutreInstallationMecaniqueDto,
	])
	.meta({ title: "Installation mécanique" });

export type InstallationMecaniqueDto = z.infer<typeof InstallationMecaniqueDto>;
export type InstallationMecanique = InstallationMecaniqueDto;

export function isVMCDoubleFlux(
	value: InstallationMecaniqueDto,
): value is VMCDoubleFluxDto;

export function isVMCDoubleFlux(
	value: InstallationMecanique,
): value is VMCDoubleFlux;

export function isVMCDoubleFlux(
	value: InstallationMecanique | InstallationMecaniqueDto,
): value is VMCDoubleFlux | VMCDoubleFluxDto {
	return value.type === TypeVentilationMecanique.vmc_double_flux;
}

export function isPuitsClimatique(
	value: InstallationMecaniqueDto,
): value is PuitsClimatiqueDto;

export function isPuitsClimatique(
	value: InstallationMecanique,
): value is PuitsClimatique;

export function isPuitsClimatique(
	value: InstallationMecanique | InstallationMecaniqueDto,
): value is PuitsClimatique | PuitsClimatiqueDto {
	return value.type === TypeVentilationMecanique.puits_climatique;
}

export function isAutreInstallationMecanique(
	value: InstallationMecaniqueDto,
): value is AutreInstallationMecaniqueDto;

export function isAutreInstallationMecanique(
	value: InstallationMecanique,
): value is AutreInstallationMecanique;

export function isAutreInstallationMecanique(
	value: InstallationMecanique | InstallationMecaniqueDto,
): value is AutreInstallationMecanique | AutreInstallationMecaniqueDto {
	return !isVMCDoubleFlux(value) && !isPuitsClimatique(value);
}
