import type {
	Installation,
	InstallationPerformance,
} from "../../src/refroidissement/installation/types.js";
import { CONSOMMATION_REFROIDISSEMENT } from "./generateur.fixtures.js";
import {
	SYSTEME,
	withPerformance as withSystemePerformance,
} from "./systeme.fixtures.js";

export const INSTALLATION: Installation = {
	id: "4f0b1c2a-0000-4000-8000-000000000211",
	description: "Climatisation du séjour",
	surface: 40,
	systemes: [SYSTEME],
};

export const withPerformance = (
	value: Installation,
): InstallationPerformance => ({
	...value,
	systemes: value.systemes.map(withSystemePerformance),
	data: {
		consommations: [CONSOMMATION_REFROIDISSEMENT],
		bfr: 1200,
		caux: 0,
		rdim: 1,
	},
});
