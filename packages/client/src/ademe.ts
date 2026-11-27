import {
	type FetchXMLOptions,
	fetchXML,
} from "@open-dpe-logement/ademe-client";
import { createContext, mapDiagnostic } from "@open-dpe-logement/ademe-mapper";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import {
	type Audit,
	type DPE,
	parseAudit,
	parseDPE,
} from "@open-dpe-logement/ademe-schemas";
import { type Diagnostic, parseDiagnostic } from "@open-dpe-logement/schemas";

/** Logement d'un Audit (couple scénario / étape). */
export type LogementAudit = Audit["logement_collection"][number];

/**
 * Récupère un DPE auprès de l'observatoire DPE-Audit.
 *
 * @throws {HttpError} erreur documentée de l'API
 * @throws {AdemeValidationError} DPE non conforme ou version non supportée
 * @throws {Error} erreurs natives de `ademe-client` et XML mal formé
 */
export const fetchDPE = async (
	id: string,
	options: FetchXMLOptions,
): Promise<DPE> =>
	parseDPE(parseXML(await fetchXML({ type: "dpe", id, options })));

/**
 * Récupère un Audit auprès de l'observatoire DPE-Audit.
 *
 * @throws {HttpError} erreur documentée de l'API
 * @throws {AdemeValidationError} Audit non conforme ou version non supportée
 * @throws {Error} erreurs natives de `ademe-client` et XML mal formé
 */
export const fetchAudit = async (
	id: string,
	options: FetchXMLOptions,
): Promise<Audit> =>
	parseAudit(parseXML(await fetchXML({ type: "audit", id, options })));

/**
 * Convertit un DPE en diagnostic validé et normalisé.
 *
 * @throws {ValidationError} donnée incompatible avec le schéma Open DPE Logement
 */
export const mapDPE = (dpe: DPE): Diagnostic =>
	parseDiagnostic(mapDiagnostic(createContext({ ...dpe, type: "dpe" })));

/**
 * Convertit un logement d'un Audit en diagnostic validé et normalisé.
 *
 * @param logement élément de `audit.logement_collection`
 * @throws {ValidationError} donnée incompatible avec le schéma Open DPE Logement
 */
export const mapAudit = (audit: Audit, logement: LogementAudit): Diagnostic =>
	parseDiagnostic(
		mapDiagnostic(createContext({ ...audit, type: "audit", logement })),
	);
