import { TypeVentilation } from "./enums.js";

import type {
	Installation,
	InstallationNaturelle,
	InstallationMecanique,
	InstallationVMCDoubleFlux,
	InstallationPuitClimatique,
	InstallationMecaniqueAutres,
} from "./types.js";

export function isVentilationNaturelle(
	value: Installation,
): value is InstallationNaturelle {
	return (
		value.type === TypeVentilation.enum.ventilation_ouverture_fenetres ||
		value.type === TypeVentilation.enum.ventilation_entrees_air_hautes_basses ||
		value.type ===
			TypeVentilation.enum
				.ventilation_naturelle_conduit_entrees_air_hygroreglables ||
		value.type === TypeVentilation.enum.ventilation_naturelle_conduit
	);
}

export function isVentilationMecanique(
	value: Installation,
): value is InstallationMecanique {
	return (
		isVentilationVMCDoubleFlux(value) ||
		isVentilationPuitClimatique(value) ||
		isVentilationMecaniqueAutres(value)
	);
}

export function isVentilationVMCDoubleFlux(
	value: Installation,
): value is InstallationVMCDoubleFlux {
	return value.type === TypeVentilation.enum.vmc_double_flux;
}

export function isVentilationPuitClimatique(
	value: Installation,
): value is InstallationPuitClimatique {
	return value.type === TypeVentilation.enum.puit_climatique;
}

export function isVentilationMecaniqueAutres(
	value: Installation,
): value is InstallationMecaniqueAutres {
	return (
		value.type === TypeVentilation.enum.vmc_simple_flux_autoreglable ||
		value.type === TypeVentilation.enum.vmc_simple_flux_hygroreglable_a ||
		value.type === TypeVentilation.enum.vmc_simple_flux_hygroreglable_gaz ||
		value.type === TypeVentilation.enum.vmc_simple_flux_hygroreglable_b ||
		value.type === TypeVentilation.enum.vmc_basse_pression_autoreglable ||
		value.type === TypeVentilation.enum.vmc_basse_pression_hygroreglable_a ||
		value.type === TypeVentilation.enum.vmc_basse_pression_hygroreglable_b ||
		value.type === TypeVentilation.enum.ventilation_hybride ||
		value.type ===
			TypeVentilation.enum.ventilation_hybride_entrees_air_hygroreglables ||
		value.type === TypeVentilation.enum.ventilation_mecanique_conduit ||
		value.type === TypeVentilation.enum.ventilation_mecanique_insufflation
	);
}
