import * as z from "zod";
import { id, non_applicable, Consommation } from "../../common/types.js";
import { TypeVentilation } from "./enums.js";

export const InstallationBase = z.object({
	id,
	description: z.string(),
	surface: z.number().positive(),
	type: TypeVentilation,
	annee_installation: z.number().int().nullable(),
	installation_collective: z.boolean().nullable(),
	echangeur_thermique: z.boolean().nullable(),
});

export const InstallationNaturelle = InstallationBase.extend({
	type: TypeVentilation.extract([
		TypeVentilation.enum.ventilation_ouverture_fenetres,
		TypeVentilation.enum.ventilation_entrees_air_hautes_basses,
		TypeVentilation.enum
			.ventilation_naturelle_conduit_entrees_air_hygroreglables,
		TypeVentilation.enum.ventilation_naturelle_conduit,
	]),
	annee_installation: non_applicable,
	installation_collective: non_applicable,
	echangeur_thermique: non_applicable,
});

export const InstallationMecaniqueBase = InstallationBase.extend({
	type: TypeVentilation.extract([
		TypeVentilation.enum.vmc_simple_flux_autoreglable,
		TypeVentilation.enum.vmc_simple_flux_hygroreglable_a,
		TypeVentilation.enum.vmc_simple_flux_hygroreglable_gaz,
		TypeVentilation.enum.vmc_simple_flux_hygroreglable_b,
		TypeVentilation.enum.vmc_basse_pression_autoreglable,
		TypeVentilation.enum.vmc_basse_pression_hygroreglable_a,
		TypeVentilation.enum.vmc_basse_pression_hygroreglable_b,
		TypeVentilation.enum.ventilation_hybride,
		TypeVentilation.enum.ventilation_hybride_entrees_air_hygroreglables,
		TypeVentilation.enum.ventilation_mecanique_conduit,
		TypeVentilation.enum.ventilation_mecanique_insufflation,
		TypeVentilation.enum.vmc_double_flux,
		TypeVentilation.enum.puit_climatique,
	]),
});

export const InstallationVMCDoubleFlux = InstallationMecaniqueBase.extend({
	type: TypeVentilation.extract([TypeVentilation.enum.vmc_double_flux]),
});

export const InstallationPuitClimatique = InstallationMecaniqueBase.extend({
	type: TypeVentilation.extract([TypeVentilation.enum.puit_climatique]),
});

export const InstallationMecaniqueAutres = InstallationMecaniqueBase.extend({
	type: TypeVentilation.extract([
		TypeVentilation.enum.vmc_simple_flux_autoreglable,
		TypeVentilation.enum.vmc_simple_flux_hygroreglable_a,
		TypeVentilation.enum.vmc_simple_flux_hygroreglable_gaz,
		TypeVentilation.enum.vmc_simple_flux_hygroreglable_b,
		TypeVentilation.enum.vmc_basse_pression_autoreglable,
		TypeVentilation.enum.vmc_basse_pression_hygroreglable_a,
		TypeVentilation.enum.vmc_basse_pression_hygroreglable_b,
		TypeVentilation.enum.ventilation_hybride,
		TypeVentilation.enum.ventilation_hybride_entrees_air_hygroreglables,
		TypeVentilation.enum.ventilation_mecanique_conduit,
		TypeVentilation.enum.ventilation_mecanique_insufflation,
	]),
	echangeur_thermique: non_applicable,
});

export const InstallationMecanique = z.union([
	InstallationVMCDoubleFlux,
	InstallationPuitClimatique,
	InstallationMecaniqueAutres,
]);

export const Installation = z.union([
	InstallationNaturelle,
	InstallationMecanique,
]);

export const InstallationPerformance = z.intersection(
	Installation,
	z.object({
		data: z.object({
			consommations: z.array(Consommation),
			hvent: z.number(),
			caux: z.number(),
			rut: z.number(),
			pvent_moy: z.number(),
			pvent: z.number().nullable(),
			smea_conv: z.number(),
			qvarep_conv: z.number(),
			qvasouf_conv: z.number(),
			rdim: z.number(),
		}),
	}),
);

export type Installation = z.infer<typeof Installation>;
export type InstallationPerformance = z.infer<typeof InstallationPerformance>;
export type InstallationBase = z.infer<typeof InstallationBase>;
export type InstallationNaturelle = z.infer<typeof InstallationNaturelle>;
export type InstallationMecanique = z.infer<typeof InstallationMecanique>;
export type InstallationMecaniqueBase = z.infer<
	typeof InstallationMecaniqueBase
>;
export type InstallationVMCDoubleFlux = z.infer<
	typeof InstallationVMCDoubleFlux
>;
export type InstallationPuitClimatique = z.infer<
	typeof InstallationPuitClimatique
>;
export type InstallationMecaniqueAutres = z.infer<
	typeof InstallationMecaniqueAutres
>;
