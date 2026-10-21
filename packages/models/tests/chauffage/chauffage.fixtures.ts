import type {
	Chauffage,
	ChauffagePerformance,
} from "../../src/chauffage/types.js";

import { CASCADE } from "./cascade.fixtures.js";
import {
	EMETTEUR,
	withPerformance as withEmetteurPerformance,
} from "./emetteur.fixtures.js";
import {
	CHAUDIERE_COMBUSTION,
	PAC_HYBRIDE,
	EMETTEUR_ELECTRIQUE,
	withPerformance as withGenerateurPerformance,
} from "./generateur.fixtures.js";
import {
	INSTALLATION,
	withPerformance as withInstallationPerformance,
} from "./installation.fixtures.js";

/**
 * Agrégat chauffage valide, réutilisable par les tests `diagnostic`.
 *
 * Aucune référence externe au domaine chauffage (enveloppe, ECS...) :
 * `generateur_mixte_id` et `reseau_chaleur_id` sont à `null`.
 *
 * Références internes (UUID constants, cf. `*.fixtures.ts`) :
 * - émetteur   c4a0f000-0000-4000-8000-000000000101 : radiateur (EMETTEUR)
 * - générateur c4a0f000-0000-4000-8000-000000000201 : chaudière gaz (CHAUDIERE_COMBUSTION)
 * - générateur c4a0f000-0000-4000-8000-000000000211 : PAC hybride (PAC_HYBRIDE)
 * - générateur c4a0f000-0000-4000-8000-000000000208 : panneaux rayonnants (EMETTEUR_ELECTRIQUE)
 * - installation c4a0f000-0000-4000-8000-000000000401 (INSTALLATION) :
 *   - système central c4a0f000-0000-4000-8000-000000000301 → chaudière, réseau hydraulique → radiateur
 *   - système divisé  c4a0f000-0000-4000-8000-000000000303 → panneaux rayonnants
 * - cascade c4a0f000-0000-4000-8000-000000000501 (CASCADE) : chaudière + PAC hybride
 */
export const CHAUFFAGE: Chauffage = {
	emetteurs: [EMETTEUR],
	generateurs: [CHAUDIERE_COMBUSTION, PAC_HYBRIDE, EMETTEUR_ELECTRIQUE],
	installations: [INSTALLATION],
	cascades: [CASCADE],
};

export const withPerformance = (value: Chauffage): ChauffagePerformance => ({
	...value,
	emetteurs: value.emetteurs.map(withEmetteurPerformance),
	generateurs: value.generateurs.map(withGenerateurPerformance),
	installations: value.installations.map(withInstallationPerformance),
	data: {
		consommations: [],
		bch: 5000,
		bch_hp: 4000,
		pch: 1,
		f: 0,
		as: 500,
		ai: 1000,
		qgen: 0,
		qgen_rec: 0,
		effet_joule: false,
		surface_thermique: 100,
	},
});

/** Variante calculée de `CHAUFFAGE`. */
export const CHAUFFAGE_PERFORMANCE: ChauffagePerformance =
	withPerformance(CHAUFFAGE);
