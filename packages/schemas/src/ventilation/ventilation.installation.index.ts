export {
	type InstallationNaturelle,
	type InstallationNaturelleSchema,
	TypeVentilationNaturelle,
} from "./ventilation.installation-naturelle.js";

export {
	type InstallationMecanique,
	type InstallationMecaniqueSchema,
	type VMCDoubleFlux,
	type VMCDoubleFluxSchema,
	type PuitsClimatique,
	type PuitsClimatiqueSchema,
	type AutreInstallationMecanique,
	type AutreInstallationMecaniqueSchema,
	TypeVentilationMecanique,
	isVMCDoubleFlux,
	isPuitsClimatique,
	isAutreInstallationMecanique,
} from "./ventilation.installation-mecanique.js";

export {
	type Installation,
	type InstallationSchema,
	TypeVentilation,
	isVentilationNaturelle,
	isVentilationMecanique,
} from "./ventilation.installation.js";
