/**
 * Fixtures dont le diagnostic mappé est attendu invalide (`UNPROCESSABLE`).
 *
 * - `donnee-source` : donnée ADEME incompatible, rejet légitime (principe :
 *   le mapper ne corrige pas la source, la validation finale la rejette)
 * - `hors-methode` : équipement hors méthode 3CL, rejet volontaire
 * - `mapper` : défaut connu du mapper, à corriger puis retirer de la liste
 *
 * `chemins` : chemins des issues de validation attendues, index de tableau
 * remplacés par `*`. Toute issue hors de ces chemins fait échouer le test.
 */

export type Cause = "donnee-source" | "hors-methode" | "mapper";

export type ExpectedInvalid = {
	cause: Cause;
	raison: string;
	chemins: string[];
};

const ETS_INTROUVABLE =
	"Paroi adjacente à un espace tampon solarisé sans `reference_lnc` identifiable (aucun ETS ou plusieurs)";
const MUR_INTROUVABLE =
	"Pont thermique sans référence au mur (`reference_1`/`reference_2`) et mur non identifiable par l'ouverture ou la table de valeurs";
const DATE_VISITE =
	"Date de visite postérieure à la date d'établissement du DPE";

const ets = (...collections: ("murs" | "baies" | "portes")[]): string[] =>
	collections.map(
		(collection) =>
			`enveloppe.${collection}.*.position.reference_local_non_chauffe`,
	);

export const EXPECTED_INVALID: Record<string, ExpectedInvalid> = {
	// --- Donnée source ---------------------------------------------------------
	"2222E3149434Z": {
		cause: "donnee-source",
		raison: ETS_INTROUVABLE,
		chemins: ets("murs", "baies"),
	},
	"2259E1888958O": {
		cause: "donnee-source",
		raison: ETS_INTROUVABLE,
		chemins: ets("murs", "baies"),
	},
	"2385E1380210J": {
		cause: "donnee-source",
		raison: ETS_INTROUVABLE,
		chemins: ets("murs", "baies"),
	},
	"2403E1265440A": {
		cause: "donnee-source",
		raison: ETS_INTROUVABLE,
		chemins: ets("murs", "baies", "portes"),
	},
	"2404E0221235I": {
		cause: "donnee-source",
		raison: ETS_INTROUVABLE,
		chemins: ets("murs", "baies"),
	},
	"2426E2242044P": {
		cause: "donnee-source",
		raison: ETS_INTROUVABLE,
		chemins: ets("murs", "portes"),
	},
	"2484E0219449S": {
		cause: "donnee-source",
		raison: ETS_INTROUVABLE,
		chemins: ets("murs", "portes"),
	},
	"2484E2237449C": {
		cause: "donnee-source",
		raison: ETS_INTROUVABLE,
		chemins: ets("murs", "baies"),
	},
	"2262E3242961S": {
		cause: "donnee-source",
		raison: MUR_INTROUVABLE,
		chemins: ["enveloppe.ponts_thermiques.*.reference_mur"],
	},
	"2262E3242962T": {
		cause: "donnee-source",
		raison: MUR_INTROUVABLE,
		chemins: ["enveloppe.ponts_thermiques.*.reference_mur"],
	},
	"2262E3242963U": {
		cause: "donnee-source",
		raison: MUR_INTROUVABLE,
		chemins: ["enveloppe.ponts_thermiques.*.reference_mur"],
	},
	"2262E3242964V": {
		cause: "donnee-source",
		raison: MUR_INTROUVABLE,
		chemins: ["enveloppe.ponts_thermiques.*.reference_mur"],
	},
	"2262E3242965W": {
		cause: "donnee-source",
		raison: MUR_INTROUVABLE,
		chemins: ["enveloppe.ponts_thermiques.*.reference_mur"],
	},
	"2294E3242901Q": {
		cause: "donnee-source",
		raison: MUR_INTROUVABLE,
		chemins: ["enveloppe.ponts_thermiques.*.reference_mur"],
	},
	"2294E3242902R": {
		cause: "donnee-source",
		raison: MUR_INTROUVABLE,
		chemins: ["enveloppe.ponts_thermiques.*.reference_mur"],
	},
	"2413E0225576Q": {
		cause: "donnee-source",
		raison: MUR_INTROUVABLE,
		chemins: ["enveloppe.ponts_thermiques.*.reference_mur"],
	},
	"2268E3202196B": {
		cause: "donnee-source",
		raison:
			"Ponts thermiques sans référence à la paroi (baie, plancher bas, plancher haut) identifiable",
		chemins: ["enveloppe.ponts_thermiques.*.reference_paroi"],
	},
	"2247E1891621N": {
		cause: "donnee-source",
		raison: DATE_VISITE,
		chemins: ["date_visite"],
	},
	"2264E3231023Q": {
		cause: "donnee-source",
		raison: DATE_VISITE,
		chemins: ["date_visite"],
	},

	// --- Hors méthode ----------------------------------------------------------
	"2244E3200237U": {
		cause: "hors-methode",
		raison:
			"Générateur ECS « autre système thermodynamique électrique » (type `hors_methode`)",
		chemins: ["generateurs.*.type"],
	},
};
