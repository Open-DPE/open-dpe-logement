import type { Consommation } from "../../src/common/types.js";
import type {
	Installation,
	InstallationPerformance,
	InstallationNaturelle,
	InstallationVMCDoubleFlux,
	InstallationPuitClimatique,
	InstallationMecaniqueAutres,
} from "../../src/ventilation/installation/types.js";

export const CONSOMMATION_AUXILIAIRES: Consommation = {
	energie: "electricite",
	usage: "auxiliaires",
	cef: 100,
	cef_enr: 0,
	cep: 230,
	eges: 6.4,
};

export const INSTALLATION_NATURELLE: InstallationNaturelle = {
	id: "4f0b1c2a-0000-4000-8000-000000000101",
	description: "Ventilation naturelle par conduits",
	surface: 70,
	type: "ventilation_naturelle_conduit",
	annee_installation: null,
	installation_collective: null,
	echangeur_thermique: null,
};

export const INSTALLATION_VMC_DOUBLE_FLUX: InstallationVMCDoubleFlux = {
	id: "4f0b1c2a-0000-4000-8000-000000000102",
	description: "VMC double flux",
	surface: 90,
	type: "vmc_double_flux",
	annee_installation: 2018,
	installation_collective: false,
	echangeur_thermique: true,
};

export const INSTALLATION_PUIT_CLIMATIQUE: InstallationPuitClimatique = {
	id: "4f0b1c2a-0000-4000-8000-000000000103",
	description: "Puits climatique",
	surface: 40,
	type: "puit_climatique",
	annee_installation: 2019,
	installation_collective: true,
	echangeur_thermique: null,
};

export const INSTALLATION_MECANIQUE_AUTRES: InstallationMecaniqueAutres = {
	id: "4f0b1c2a-0000-4000-8000-000000000104",
	description: "VMC simple flux hygroréglable A",
	surface: 85,
	type: "vmc_simple_flux_hygroreglable_a",
	annee_installation: 2017,
	installation_collective: null,
	echangeur_thermique: null,
};

export const withPerformance = (
	value: Installation,
): InstallationPerformance => ({
	...value,
	data: {
		consommations: [CONSOMMATION_AUXILIAIRES],
		hvent: 25,
		caux: 100,
		rut: 1,
		pvent_moy: 35,
		pvent: null,
		smea_conv: 2,
		qvarep_conv: 1.5,
		qvasouf_conv: 0,
		rdim: 1,
	},
});
