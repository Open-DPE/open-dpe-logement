import * as z from "zod";

export const TypeVentilation = z.enum({
	ventilation_ouverture_fenetres: "ventilation_ouverture_fenetres",
	ventilation_entrees_air_hautes_basses:
		"ventilation_entrees_air_hautes_basses",
	ventilation_naturelle_conduit_entrees_air_hygroreglables:
		"ventilation_naturelle_conduit_entrees_air_hygroreglables",
	ventilation_naturelle_conduit: "ventilation_naturelle_conduit",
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
	puit_climatique: "puit_climatique",
});

export type TypeVentilation = z.infer<typeof TypeVentilation>;
