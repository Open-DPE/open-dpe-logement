import type {
	Ventilation,
	VentilationPerformance,
} from "../../src/ventilation/types.js";
import {
	CONSOMMATION_AUXILIAIRES,
	INSTALLATION_VMC_DOUBLE_FLUX,
	withPerformance as withInstallationPerformance,
} from "./installation.fixtures.js";

export const VENTILATION: Ventilation = {
	installations: [INSTALLATION_VMC_DOUBLE_FLUX],
};

export const VENTILATION_PERFORMANCE: VentilationPerformance = {
	installations: VENTILATION.installations.map(withInstallationPerformance),
	data: {
		consommations: [CONSOMMATION_AUXILIAIRES],
		caux: 100,
		hvent: 25,
		surface: 90,
		qvarep_conv: 1.5,
		qvasouf_conv: 0,
		smea_conv: 2,
	},
};
