import type { Fixture as Source } from "@open-dpe-logement/ademe-fixtures";
import { createContext, mapDiagnostic } from "@open-dpe-logement/ademe-mapper";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import {
	type Audit,
	type DPE,
	ValidationError as AdemeValidationError,
	parseAudit,
	parseDPE,
} from "@open-dpe-logement/ademe-schemas";
import {
	type Diagnostic,
	ValidationError,
	parseDiagnostic,
} from "@open-dpe-logement/schemas";

export type LogementAudit = Audit["logement_collection"][number];

export type FixtureDPE = {
	type: "dpe";
	/** Numéro du DPE. */
	id: string;
	version: DPE["enum_version_id"];
	diagnostic: Diagnostic;
	source: DPE;
};

export type FixtureAudit = {
	type: "audit";
	/** Numéro de l'Audit, commun à ses logements. */
	id: string;
	version: Audit["enum_version_audit_id"];
	scenario: LogementAudit["caracteristique_generale"]["enum_scenario_id"];
	etape: LogementAudit["caracteristique_generale"]["enum_etape_id"];
	diagnostic: Diagnostic;
	source: { audit: Audit; logement: LogementAudit };
};

export type Fixture = FixtureDPE | FixtureAudit;

export type Criteria<F extends Fixture> = {
	/** Nombre de fixtures, `Infinity` pour l'ensemble du corpus. */
	size?: number;
	/** Versions ADEME retenues, toutes par défaut. */
	versions?: ReadonlyArray<F["version"]>;
	/** Fixtures retenues, parmi celles converties. */
	filter?: (fixture: F) => boolean;
	/** Point de départ du tirage. */
	seed?: number;
};

type Convert<F extends Fixture> = (source: Source) => Iterable<F>;

/**
 * Retient des fixtures parmi les sources, dans un ordre déterministe. Une
 * source est convertie à la demande : la conversion s'arrête dès que le nombre
 * demandé est atteint.
 *
 * @throws {RangeError} `size` négatif ou nul
 * @throws {Error} corpus insuffisant
 */
export function selectFixtures<F extends Fixture>(
	sources: Source[],
	convert: Convert<F>,
	{ size = 100, versions, filter = () => true, seed = 0 }: Criteria<F> = {},
): F[] {
	if (!(size > 0))
		throw new RangeError(`Nombre de fixtures invalide : ${size}`);

	const fixtures: F[] = [];
	for (const source of shuffle(sources, seed)) {
		// Évite de convertir une source qui serait écartée
		if (versions && !hasVersion(source, versions)) continue;

		for (const fixture of convert(source)) {
			if (!filter(fixture)) continue;
			fixtures.push(fixture);
			if (fixtures.length >= size) return fixtures;
		}
	}

	if (size !== Infinity || fixtures.length === 0) {
		throw new Error(
			`Corpus insuffisant : ${fixtures.length} fixture(s) sur ${size} demandée(s). Compléter avec : npm run load (packages/ademe-fixtures)`,
		);
	}
	return fixtures;
}

export function* convertDPE({ id, xml }: Source): Iterable<FixtureDPE> {
	const dpe = attempt(() => parseDPE(parseXML(xml)));
	if (!dpe) return;

	const diagnostic = attempt(() =>
		parseDiagnostic(mapDiagnostic(createContext({ ...dpe, type: "dpe" }))),
	);
	if (!diagnostic) return;

	yield {
		type: "dpe",
		id,
		version: dpe.enum_version_id,
		diagnostic,
		source: dpe,
	};
}

/** Un Audit produit une fixture par logement (couple scénario / étape). */
export function* convertAudit({ id, xml }: Source): Iterable<FixtureAudit> {
	const audit = attempt(() => parseAudit(parseXML(xml)));
	if (!audit) return;

	for (const logement of audit.logement_collection) {
		const diagnostic = attempt(() =>
			parseDiagnostic(
				mapDiagnostic(createContext({ ...audit, type: "audit", logement })),
			),
		);
		if (!diagnostic) continue;

		yield {
			type: "audit",
			id,
			version: audit.enum_version_audit_id,
			scenario: logement.caracteristique_generale.enum_scenario_id,
			etape: logement.caracteristique_generale.enum_etape_id,
			diagnostic,
			source: { audit, logement },
		};
	}
}

/**
 * `null` si la donnée n'est pas valide : la fixture est écartée. Toute autre
 * erreur (XML mal formé, défaut du mapper) est levée telle quelle.
 */
function attempt<T>(fn: () => T): T | null {
	try {
		return fn();
	} catch (error) {
		if (
			error instanceof ValidationError ||
			error instanceof AdemeValidationError
		) {
			return null;
		}
		throw error;
	}
}

/** Version ADEME lue dans le texte : le parsing du XML est coûteux. */
function hasVersion({ xml }: Source, versions: readonly string[]): boolean {
	const version = /<enum_version(?:_audit)?_id>s*([^<s]+)s*</.exec(xml)?.[1];
	return version !== undefined && versions.includes(version);
}

/**
 * Les identifiants étant attribués par date et par département, les premiers
 * ne sont pas représentatifs du corpus. Le rang d'une source ne dépend que de
 * son identifiant et de la graine : compléter le corpus ne modifie pas l'ordre
 * des sources présentes.
 */
function shuffle(sources: Source[], seed: number): Source[] {
	return sources
		.map((source) => ({ source, rank: hash(`${seed}:${source.id}`) }))
		.sort((a, b) => a.rank - b.rank || (a.source.id < b.source.id ? -1 : 1))
		.map(({ source }) => source);
}

/** FNV-1a (32 bits), suivi du mélange final de MurmurHash3. */
function hash(value: string): number {
	let h = 0x811c9dc5;
	for (let i = 0; i < value.length; i++) {
		h = Math.imul(h ^ value.charCodeAt(i), 0x01000193);
	}
	h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
	h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
	return (h ^ (h >>> 16)) >>> 0;
}
