import type { Ecs, EcsPerformance } from "../../src/ecs/types.js";

import {
	CHAUDIERE_COMBUSTION,
	CHAUFFE_EAU_ELECTRIQUE,
	withPerformance as withGenerateurPerformance,
} from "./generateur.fixtures.js";
import {
	INSTALLATION_SOLAIRE,
	withPerformance as withInstallationPerformance,
} from "./installation.fixtures.js";

/**
 * Agrégat ECS valide, réutilisable par les tests `diagnostic`.
 *
 * Aucune référence externe au domaine ECS (chauffage...) :
 * `generateur_mixte_id` et `reseau_chaleur_id` sont à `null`.
 *
 * Références internes (UUID constants, cf. `*.fixtures.ts`) :
 * - générateur ec500000-0000-4000-8000-000000000201 : chaudière gaz (CHAUDIERE_COMBUSTION)
 * - générateur ec500000-0000-4000-8000-000000000204 : ballon électrique (CHAUFFE_EAU_ELECTRIQUE)
 * - installation ec500000-0000-4000-8000-000000000402 (INSTALLATION_SOLAIRE) :
 *   - système ec500000-0000-4000-8000-000000000301 → ballon électrique (SYSTEME)
 *   - système ec500000-0000-4000-8000-000000000302 → chaudière gaz (SYSTEME_STOCKAGE)
 */
export const ECS: Ecs = {
	generateurs: [CHAUDIERE_COMBUSTION, CHAUFFE_EAU_ELECTRIQUE],
	installations: [INSTALLATION_SOLAIRE],
};

export const withPerformance = (value: Ecs): EcsPerformance => ({
	...value,
	generateurs: value.generateurs.map(withGenerateurPerformance),
	installations: value.installations.map(withInstallationPerformance),
	data: {
		consommations: [],
		becs: 2000,
		nmax: 3,
		nadeq: 2.5,
		surface: 120,
		qgw: 300,
		qgw_rec: 0,
		qgen: 200,
		qgen_rec: 0,
		qdw: 100,
		qdw_rec: 0,
		qdw_ind_vc: 50,
		qdw_col_vc: 25,
		qdw_col_hvc: 25,
	},
});

/** Agrégat ECS calculé valide. */
export const ECS_PERFORMANCE: EcsPerformance = withPerformance(ECS);
