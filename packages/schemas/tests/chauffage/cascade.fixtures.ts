import type {
	Cascade,
	CascadePerformance,
} from "../../src/chauffage/cascade/types.js";

import { GENERATEUR_IDS } from "./generateur.fixtures.js";

/** Identifiants des cascades de chauffage (suffixe ...0005xx). */
export const CASCADE_IDS = {
	principale: "c4a0f000-0000-4000-8000-000000000501",
} as const;

/** Cascade `CHAUDIERE_COMBUSTION` (base) + `PAC_HYBRIDE`, toutes deux individuelles. */
export const CASCADE: Cascade = {
	id: CASCADE_IDS.principale,
	description: "Cascade chaudière gaz + PAC hybride",
	priorite: true,
	generateurs: [
		GENERATEUR_IDS.chaudiere_combustion,
		GENERATEUR_IDS.pac_hybride,
	],
};

export const withPerformance = (value: Cascade): CascadePerformance => ({
	...value,
	pn: 34,
	pn1: 24,
	pn2: 10,
	prel1: 0.7,
	prel2: 0.3,
});
