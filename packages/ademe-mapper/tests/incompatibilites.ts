/**
 * Incompatibilités connues : chemins des issues de validation attendues (index
 * de tableau remplacés par `*`). Toute issue hors de ces chemins est un défaut
 * et fait échouer les tests.
 *
 * - `donnee-source` : donnée ADEME incompatible, rejet légitime (principe : le
 *   mapper ne corrige pas la source, la validation la rejette)
 * - `hors-methode` : équipement hors méthode 3CL, rejet volontaire
 */

export type Cause = "donnee-source" | "hors-methode";

export type Incompatibilite = { cause: Cause; raison: string };

const ETS_INTROUVABLE: Incompatibilite = {
	cause: "donnee-source",
	raison:
		"Paroi adjacente à un espace tampon solarisé sans `reference_lnc` identifiable (aucun ETS ou plusieurs)",
};

const ETS_CHEMINS = [
	"murs",
	"planchers_bas",
	"planchers_hauts",
	"baies",
	"portes",
].map(
	(collection) =>
		`enveloppe.${collection}.*.position.reference_local_non_chauffe`,
);

export const INCOMPATIBILITES: Record<string, Incompatibilite> = {
	...Object.fromEntries(ETS_CHEMINS.map((chemin) => [chemin, ETS_INTROUVABLE])),

	"enveloppe.locaux_non_chauffes.*": {
		cause: "donnee-source",
		raison: "Local non chauffé sans surface `aue` ni `aiu`, ou ETS sans baie",
	},
	"enveloppe.baies.*.sw": {
		cause: "donnee-source",
		raison: "Facteur solaire saisi supérieur à 1",
	},
	"batiment.adresse.code_insee": {
		cause: "donnee-source",
		raison: "Adresse hors métropole ou code postal non renseigné (`00000`)",
	},
	"batiment.logements": {
		cause: "donnee-source",
		raison: "DPE immeuble de moins de 3 appartements",
	},
	date_etablissement: {
		cause: "donnee-source",
		raison: "Date de visite postérieure à la date d'établissement",
	},
	"ecs.installations": {
		cause: "donnee-source",
		raison: "Aucune installation d'ECS",
	},
	"chauffage.installations.*.systemes": {
		cause: "donnee-source",
		raison: "PAC hybride sans partie chaudière",
	},
	"chauffage.installations.*.systemes.*.reference_generateur": {
		cause: "donnee-source",
		raison: "Générateur incompatible avec le type d'émission déclaré",
	},
	"generateurs.*.type": {
		cause: "hors-methode",
		raison: "Autre système thermodynamique, générateur supprimé",
	},
};

/**
 * Taux de transformation minimal (%) par type et version ADEME. Objectif fixé
 * par l'expérience, indépendant du corpus chargé : légèrement inférieur aux
 * taux mesurés (`npm run coverage`).
 */
export const OBJECTIFS: Record<"dpe" | "audit", Record<string, number>> = {
	dpe: {
		"2": 87,
		"2.1": 90,
		"2.2": 93,
		"2.3": 92,
		"2.4": 95,
		"2.5": 94,
		"2.6": 94,
	},
	audit: {
		"2.0": 91,
		"2.1": 90,
		"2.2": 88,
		"2.3": 88,
		"2.4": 88,
		"2.5": 87,
	},
};

/**
 * Part maximale (%) des ponts thermiques de repli (`autre`), dont le mur ou la
 * paroi n'est pas identifiable. Légèrement supérieure aux parts mesurées.
 */
export const PONTS_AUTRES_MAX: Record<"dpe" | "audit", number> = {
	dpe: 1.5,
	audit: 4,
};
