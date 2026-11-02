import { TypeVentilation } from "./ventilation.installation.js";

export { type Ventilation } from "./ventilation.js";

export {
	type Installation,
	type InstallationNaturelle,
	type InstallationMecanique,
	type InstallationVMCDoubleFlux,
	type InstallationPuitsClimatique,
	type InstallationMecaniqueAutres,
	type TypeVentilation,
	isVentilationNaturelle,
	isVentilationMecanique,
	isVentilationVMCDoubleFlux,
	isVentilationPuitsClimatique,
	isVentilationMecaniqueAutres,
} from "./ventilation.installation.js";

export const enums = { type_ventilation: TypeVentilation.enum };
