import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";
import { parseArgs } from "node:util";
import { createContext } from "../dist/index.js";
import {
	CONTROLES,
	compare,
	incoherences,
	isDivergente,
} from "./controles.mjs";
import { loadCorpus } from "./corpus.mjs";

/**
 * Rapport des écarts entre les données calculées par le moteur et les données
 * calculées d'origine, sur le corpus réel.
 *
 * ```sh
 * npm run calcule -- --type=maison --source=dpe
 * npm run calcule -- --numero=2101E1042328P
 * ```
 *
 * Un contrôle est à l'**origine** d'un écart s'il diverge alors qu'aucun des
 * contrôles dont il dépend ne diverge : les écarts se traitent de l'amont vers
 * l'aval. Un écart commun à tous les moteurs de calcul relève du moteur ou
 * d'`ademe-mapper` ; un écart propre à l'un d'eux, de la source.
 *
 * @typedef {import("./corpus.mjs").Entree} Entree
 * @typedef {import("./corpus.mjs").Source} Source
 * @typedef {import("./corpus.mjs").Type} Type
 * @typedef {import("./controles.mjs").Comparaison} Comparaison
 * @typedef {{ entree: Entree, valeurs: Map<string, Comparaison>, duree: number }} Resultat
 */

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPORT_FILE = join(root, "data", "calcule-report.json");

// Nombre de diagnostics tracés par contrôle à l'origine d'un écart.
const MAX_TRACES = 20;

const { values: args } = parseArgs({
	options: {
		type: { type: "string", default: "maison" },
		source: { type: "string" },
		numero: { type: "string" },
	},
});

/** @type {readonly Type[]} */
const TYPES = ["maison", "appartement", "immeuble"];
const type = TYPES.find((item) => item === args.type);
if (!type) throw new Error(`--type attendu : ${TYPES.join(", ")}`);

/** @type {readonly Source[]} */
const SOURCES = ["dpe", "audit"];
if (args.source && !SOURCES.some((item) => item === args.source))
	throw new Error(`--source attendu : ${SOURCES.join(", ")}`);
const sources = SOURCES.filter((item) => !args.source || item === args.source);

/** Règle dont la durée de calcul est mesurée. */
const REGLE_CHRONOMETREE = "diagnostic . etiquette energie";

/**
 * Durée de calcul d'une règle (ms) sur une simulation neuve, sans cache.
 *
 * @param {NonNullable<Entree["diagnostic"]>} diagnostic
 */
function chronometre(diagnostic) {
	const debut = performance.now();
	createContext(diagnostic).evalue(REGLE_CHRONOMETREE);
	return performance.now() - debut;
}

/**
 * @param {Entree} entree
 * @returns {Resultat["valeurs"]}
 */
function calcule({ diagnostic, logement }) {
	if (!diagnostic) throw new Error("Diagnostic non valide");
	const simulation = createContext(diagnostic);
	/** @type {Resultat["valeurs"]} */
	const valeurs = new Map();
	for (const controle of CONTROLES) {
		const comparaison = compare(controle, simulation, logement.sortie);
		if (comparaison) valeurs.set(controle.nom, comparaison);
	}
	return valeurs;
}

/**
 * Contrôles à l'origine d'un écart : divergents, sans divergence en amont.
 *
 * @param {Resultat["valeurs"]} valeurs
 * @returns {Set<string>}
 */
function origines(valeurs) {
	const diverge = (/** @type {string} */ nom) => {
		const comparaison = valeurs.get(nom);
		return comparaison !== undefined && isDivergente(comparaison);
	};
	return new Set(
		CONTROLES.filter(
			({ nom, amont = [] }) => diverge(nom) && !amont.some(diverge),
		).map(({ nom }) => nom),
	);
}

/**
 * Famille du moteur de calcul d'origine, indépendamment de sa version.
 *
 * @param {Entree} entree
 */
function famille({ moteur }) {
	if (/tribu/i.test(moteur)) return "tribu";
	if (/slama/i.test(moteur)) return "slama";
	if (/bbs/i.test(moteur)) return "bbs";
	return moteur === "inconnu" ? "inconnu" : "autre";
}

/** @param {number} value */
const arrondi = (value, digits = 1) =>
	Number.isFinite(value) ? Number(value.toFixed(digits)) : null;

/**
 * Quantile d'une liste triée.
 *
 * @param {number[]} values
 * @param {number} q
 */
const quantile = (values, q) =>
	values[Math.min(values.length - 1, Math.floor(values.length * q))] ?? NaN;

/** @param {Comparaison[]} comparaisons */
function statistiques(comparaisons) {
	/** @param {Comparaison["cas"]} cas */
	const compte = (cas) =>
		comparaisons.filter((item) => item.cas === cas).length;
	const nonNulles = comparaisons.filter(({ cas }) => cas !== "nuls");
	const ecarts = nonNulles.map(({ ecart }) => ecart).sort((a, b) => a - b);
	const ratios = comparaisons
		.filter(({ cas }) => cas === "ecart")
		.map(({ moteur, source }) => moteur / source)
		.sort((a, b) => a - b);
	/** @param {number} seuil */
	const part = (seuil) =>
		arrondi(
			(100 * ecarts.filter((item) => item <= seuil).length) / ecarts.length,
		);

	return {
		n: nonNulles.length,
		nuls: compte("nuls"),
		source_nulle: compte("source_nulle"),
		moteur_nul: compte("moteur_nul"),
		non_finis: compte("non_fini"),
		ratio_median: arrondi(quantile(ratios, 0.5), 3),
		"≤ 1 %": part(0.01),
		"≤ 5 %": part(0.05),
		"≤ 10 %": part(0.1),
		ecart_median: arrondi(100 * quantile(ecarts, 0.5)),
		ecart_p90: arrondi(100 * quantile(ecarts, 0.9)),
		convertis: comparaisons.filter(({ facteur }) => facteur !== 1).length,
	};
}

/**
 * @param {Resultat[]} resultats
 * @param {(entree: Entree) => string} cle
 */
function parGroupe(resultats, cle) {
	/** @type {Map<string, Resultat[]>} */
	const groupes = new Map();
	for (const resultat of resultats) {
		const key = cle(resultat.entree);
		groupes.set(key, [...(groupes.get(key) ?? []), resultat]);
	}
	return new Map([...groupes].sort(([, a], [, b]) => b.length - a.length));
}

/**
 * Synthèse d'un point de contrôle : écart relatif signé, en % de la donnée
 * d'origine. Deux valeurs nulles comptent pour un écart nul ; une donnée
 * d'origine nulle ou une valeur du moteur non finie sont exclues (écart
 * relatif non défini).
 *
 * L'écart type est sensible aux valeurs extrêmes : le lire avec la médiane.
 *
 * @param {Comparaison[]} comparaisons
 */
function synthese(comparaisons) {
	const ecarts = comparaisons
		.filter(({ cas }) => cas !== "source_nulle" && cas !== "non_fini")
		.map(({ cas, moteur, source }) =>
			cas === "nuls" ? 0 : (100 * (moteur - source)) / Math.abs(source),
		);
	const n = ecarts.length;
	const moyenne = n ? ecarts.reduce((acc, item) => acc + item, 0) / n : NaN;
	const variance = n
		? ecarts.reduce((acc, item) => acc + (item - moyenne) ** 2, 0) / n
		: NaN;
	const tries = [...ecarts].sort((a, b) => a - b);

	return {
		n,
		exclus: comparaisons.length - n,
		ecart_moyen: arrondi(moyenne, 2),
		ecart_type: arrondi(Math.sqrt(variance), 2),
		ecart_median: arrondi(quantile(tries, 0.5), 2),
		"≤ 5 %": arrondi(
			(100 * ecarts.filter((item) => Math.abs(item) <= 5).length) / n,
		),
	};
}

/**
 * @param {Resultat[]} resultats
 * @param {string} nom
 */
const comparaisonsDe = (resultats, nom) =>
	resultats.flatMap(({ valeurs }) => valeurs.get(nom) ?? []);

// --- Détail d'un diagnostic -------------------------------------------------

if (args.numero) {
	const entrees = await loadCorpus(type, { sources, numero: args.numero });
	if (entrees.length === 0)
		throw new Error(`Aucun diagnostic ${type} de numéro ${args.numero}`);

	for (const entree of entrees) {
		console.log(
			`\n${entree.id} — ${entree.source} v${entree.version}, ${entree.logiciel}, ${entree.moteur}`,
		);
		if (!entree.diagnostic) {
			console.log("  Diagnostic non valide (cf. ademe-mapper).");
			continue;
		}
		const motifs = incoherences(entree.logement.sortie);
		if (motifs.length)
			console.log(`  Source incohérente : ${motifs.join(", ")}`);

		const valeurs = calcule(entree);
		const aLOrigine = origines(valeurs);
		console.table(
			Object.fromEntries(
				[...valeurs].map(([nom, item]) => [
					nom,
					{
						moteur: arrondi(item.moteur, 2),
						source: arrondi(item.source, 2),
						"écart %": arrondi(100 * item.ecart),
						origine: aLOrigine.has(nom) ? "●" : "",
					},
				]),
			),
		);
	}
	process.exit(0);
}

// --- Évaluation -------------------------------------------------------------

/** @type {Record<string, unknown>} */
const json = {};
/** @type {number[]} Durées de calcul de `REGLE_CHRONOMETREE` (ms) */
const durees = [];
/** @type {Map<string, Map<string, Comparaison[]>>} Comparaisons par contrôle, puis par source */
const comparaisons = new Map(CONTROLES.map(({ nom }) => [nom, new Map()]));

for (const source of sources) {
	const entrees = await loadCorpus(type, { sources: [source] });
	const valides = entrees.filter(({ diagnostic }) => diagnostic !== null);

	/** @type {Resultat[]} */
	const resultats = [];
	/** @type {{ id: string, message: string }[]} */
	const erreurs = [];
	/** @type {Map<string, number>} */
	const motifs = new Map();
	let incoherentes = 0;

	for (const entree of valides) {
		const anomalies = incoherences(entree.logement.sortie);
		for (const motif of anomalies)
			motifs.set(motif, (motifs.get(motif) ?? 0) + 1);
		if (anomalies.length > 0) {
			incoherentes++;
			continue;
		}
		try {
			if (!entree.diagnostic) continue;
			const duree = chronometre(entree.diagnostic);
			resultats.push({ entree, valeurs: calcule(entree), duree });
			durees.push(duree);
		} catch (error) {
			erreurs.push({ id: entree.id, message: String(error) });
		}
	}

	for (const { nom } of CONTROLES)
		comparaisons.get(nom)?.set(source, comparaisonsDe(resultats, nom));

	const originesDe = new Map(
		resultats.map((resultat) => [resultat, origines(resultat.valeurs)]),
	);
	const familles = parGroupe(resultats, famille);
	const versions = parGroupe(resultats, ({ version }) => version);

	const population = {
		total: entrees.length,
		non_valides: entrees.length - valides.length,
		incoherentes,
		erreurs: erreurs.length,
		compares: resultats.length,
	};

	const controles = CONTROLES.map(({ nom, xpath, amont = [] }) => {
		const traces = resultats
			.filter((resultat) => originesDe.get(resultat)?.has(nom))
			.map(({ entree, valeurs }) => ({ entree, item: valeurs.get(nom) }))
			.flatMap(({ entree, item }) => (item ? [{ entree, item }] : []))
			.sort((a, b) => b.item.ecart - a.item.ecart);

		/** @param {Map<string, Resultat[]>} groupes */
		const parCle = (groupes) =>
			Object.fromEntries(
				[...groupes].map(([key, groupe]) => [
					key,
					statistiques(comparaisonsDe(groupe, nom)),
				]),
			);

		return {
			nom,
			xpath,
			amont,
			...statistiques(comparaisonsDe(resultats, nom)),
			origine: traces.length,
			moteurs: parCle(familles),
			versions: parCle(versions),
			traces: traces.slice(0, MAX_TRACES).map(({ entree, item }) => ({
				id: entree.id,
				version: entree.version,
				logiciel: entree.logiciel,
				moteur_source: entree.moteur,
				...item,
			})),
		};
	});

	json[source] = {
		population,
		incoherences: Object.fromEntries(motifs),
		erreurs,
		controles,
	};

	// --- Console
	console.log(`\n=== ${type.toUpperCase()} — ${source.toUpperCase()} ===\n`);
	console.table(population);
	if (motifs.size) console.table(Object.fromEntries(motifs));

	console.log(
		"\nÉcarts (%) ; origine : divergence de plus de 5 % sans divergence en amont\n",
	);
	console.table(
		Object.fromEntries(
			controles.map((item) => [
				item.nom,
				{
					n: item.n,
					"source nulle": item.source_nulle,
					"moteur nul": item.moteur_nul,
					"non fini": item.non_finis,
					"ratio méd.": item.ratio_median,
					"≤ 1 %": item["≤ 1 %"],
					"≤ 5 %": item["≤ 5 %"],
					"≤ 10 %": item["≤ 10 %"],
					p90: item.ecart_p90,
					origine: item.origine,
				},
			]),
		),
	);

	console.log("\nPart à 5 % près, par moteur de calcul d'origine\n");
	console.table(
		Object.fromEntries(
			controles.map((item) => [
				item.nom,
				Object.fromEntries(
					Object.entries(item.moteurs).map(([key, stats]) => [
						`${key} (${familles.get(key)?.length ?? 0})`,
						stats["≤ 5 %"],
					]),
				),
			]),
		),
	);
}

// --- Synthèse des points de contrôle ----------------------------------------

const syntheses = CONTROLES.map(({ nom, xpath }) => {
	const parSource = comparaisons.get(nom) ?? new Map();
	return {
		nom,
		xpath,
		total: synthese([...parSource.values()].flat()),
		...Object.fromEntries(
			[...parSource].map(([source, items]) => [source, synthese(items)]),
		),
	};
});

console.log("\nSynthèse : écart relatif signé (%), toutes sources\n");
console.table(
	Object.fromEntries(
		syntheses.map(({ nom, total }) => [
			nom,
			{
				n: total.n,
				moyen: total.ecart_moyen,
				"écart type": total.ecart_type,
				médian: total.ecart_median,
				"≤ 5 %": total["≤ 5 %"],
			},
		]),
	),
);

const echantillons = durees.length;
const duree_moyenne = echantillons
	? arrondi(durees.reduce((acc, item) => acc + item, 0) / echantillons, 2)
	: null;
console.log(
	`\n${echantillons} échantillons ; « ${REGLE_CHRONOMETREE} » : ${duree_moyenne} ms en moyenne`,
);

mkdirSync(dirname(REPORT_FILE), { recursive: true });
writeFileSync(
	REPORT_FILE,
	JSON.stringify(
		{
			type,
			echantillons,
			duree_moyenne: {
				regle: REGLE_CHRONOMETREE,
				unite: "ms",
				valeur: duree_moyenne,
			},
			synthese: syntheses,
			sources: json,
		},
		null,
		2,
	) + "\n",
	"utf-8",
);
console.log(`\nDétail complet : ${REPORT_FILE}`);
