import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { createContext, mapDiagnostic } from "@open-dpe-logement/ademe-mapper";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { audit, dpe } from "@open-dpe-logement/ademe-schemas";
import { ValidationError, parseDiagnostic } from "@open-dpe-logement/schemas";

/**
 * Corpus réel (régénérable, hors dépôt) : diagnostics valides et données
 * calculées d'origine.
 *
 * @typedef {"dpe" | "audit"} Source
 * @typedef {"maison" | "appartement" | "immeuble"} Type
 * @typedef {import("@open-dpe-logement/schemas").Diagnostic} Diagnostic
 * @typedef {import("@open-dpe-logement/ademe-mapper").Input["logement"]} Logement
 *
 * @typedef {object} Entree
 * @property {string} id numéro, suivi du scénario et de l'étape pour un Audit
 * @property {Source} source
 * @property {string} version version ADEME
 * @property {string} logiciel logiciel d'origine
 * @property {string} moteur moteur de calcul d'origine
 * @property {Logement} logement donnée d'origine, dont les données calculées (`sortie`)
 * @property {Diagnostic | null} diagnostic `null` si la donnée mappée n'est pas valide
 */

/** Méthodes ADEME (`enum_methode_application_dpe_log_id`) par type. */
const METHODES = {
	maison: new Set(["1"]),
	appartement: new Set(["2", "3", "4", "5", "31", "32", "35", "36", "37"]),
	immeuble: new Set(["6", "7", "8", "9", "26", "27", "28", "29", "30"]),
};

const METHODE_XML =
	/<enum_methode_application_dpe_log_id>\s*(\d+)\s*<\/enum_methode_application_dpe_log_id>/g;

/**
 * Évite de parser les XML sans logement du type demandé.
 *
 * @param {string} xml
 * @param {Type} type
 */
const contient = (xml, type) =>
	[...xml.matchAll(METHODE_XML)].some(([, id]) => METHODES[type].has(id ?? ""));

/**
 * Logiciel et moteur de calcul, absents des types ADEME (bloc anonymisé).
 *
 * @param {any} data donnée brute
 */
function mapOrigine(data) {
	const auteur =
		data.administratif.diagnostiqueur ?? data.administratif.auditeur ?? {};
	return {
		logiciel: String(auteur.version_logiciel ?? "inconnu"),
		moteur: String(auteur.version_moteur_calcul ?? "inconnu"),
	};
}

/**
 * @param {import("@open-dpe-logement/ademe-mapper").Input} input
 * @returns {Diagnostic | null}
 */
function mapEntree(input) {
	const data = mapDiagnostic(createContext(input));
	try {
		return parseDiagnostic(data);
	} catch (error) {
		// Donnée source incompatible, suivie par `ademe-mapper`.
		if (error instanceof ValidationError) return null;
		throw error;
	}
}

/**
 * Entrées du corpus pour un type de diagnostic.
 *
 * @param {Type} type
 * @param {{ sources?: readonly Source[], numero?: string | undefined }} [options]
 * @returns {Promise<Entree[]>}
 */
export async function loadCorpus(type, options = {}) {
	const { sources = ["dpe", "audit"], numero } = options;
	const methodes = METHODES[type];
	/** @type {Entree[]} */
	const entrees = [];

	for (const source of sources) {
		for (const { id, xml } of await loadFixtures(source)) {
			if (numero && id !== numero) continue;
			if (!contient(xml, type)) continue;

			const raw = parseXML(xml);
			const origine = mapOrigine(raw);

			if (source === "dpe") {
				const data = dpe.parseDPE(raw);
				entrees.push({
					id,
					source,
					version: data.enum_version_id,
					...origine,
					logement: data.logement,
					diagnostic: mapEntree({ ...data, type: "dpe" }),
				});
				continue;
			}

			const data = audit.parseAudit(raw);
			for (const logement of data.logement_collection) {
				const general = logement.caracteristique_generale;
				if (!methodes.has(general.enum_methode_application_dpe_log_id))
					continue;
				entrees.push({
					id: `${id} ${general.enum_scenario_id}/${general.enum_etape_id}`,
					source,
					version: data.enum_version_audit_id,
					...origine,
					logement,
					diagnostic: mapEntree({ ...data, type: "audit", logement }),
				});
			}
		}
	}

	return entrees;
}
