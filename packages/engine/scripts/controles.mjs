/**
 * Points de contrôle : donnée calculée par le moteur et donnée calculée
 * d'origine (`logement/sortie`), de l'amont vers l'aval du calcul.
 *
 * Les données d'origine ne sont pas fiables : un écart n'est pas une erreur du
 * moteur, mais doit être expliqué (moteur, `ademe-mapper` ou source).
 *
 * @typedef {import("../dist/index.js").Context} Simulation
 * @typedef {import("./corpus.mjs").Entree["logement"]["sortie"]} Sortie
 *
 * @typedef {object} Controle
 * @property {string} nom règle du moteur
 * @property {string} xpath donnée d'origine, sous `logement/sortie`
 * @property {(simulation: Simulation) => number} moteur
 * @property {(sortie: Sortie) => number | null | undefined} source
 * @property {true} [wh] donnée d'origine en Wh ou en kWh selon le logiciel
 * @property {string[]} [amont] contrôles dont celui-ci dépend
 */

/**
 * Donnée de refroidissement, non calculée par la source sans climatisation.
 *
 * @param {Sortie} sortie
 * @param {number} valeur
 */
const siRefroidissement = ({ apport_et_besoin }, valeur) =>
	apport_et_besoin.apport_interne_fr > 0 ? valeur : null;

/**
 * Consommation nette de l'électricité photovoltaïque autoconsommée : les
 * consommations publiées (`ef_conso`) en sont déduites (XSD), le moteur la
 * porte à part (`electricite_renouvelable`).
 *
 * @param {{ total: number, electricite_renouvelable?: number }} usage
 */
const nette = ({ total, electricite_renouvelable }) =>
	total - (electricite_renouvelable ?? 0);

/** @type {Controle[]} */
export const CONTROLES = [
	// --- Déperditions
	{
		nom: "enveloppe . dp . mur",
		xpath: "deperdition/deperdition_mur",
		moteur: ({ evalue }) => evalue("enveloppe . dp").mur,
		source: ({ deperdition }) => deperdition.deperdition_mur,
	},
	{
		nom: "enveloppe . dp . plancher bas",
		xpath: "deperdition/deperdition_plancher_bas",
		moteur: ({ evalue }) => evalue("enveloppe . dp").plancher_bas,
		source: ({ deperdition }) => deperdition.deperdition_plancher_bas,
	},
	{
		nom: "enveloppe . dp . plancher haut",
		xpath: "deperdition/deperdition_plancher_haut",
		moteur: ({ evalue }) => evalue("enveloppe . dp").plancher_haut,
		source: ({ deperdition }) => deperdition.deperdition_plancher_haut,
	},
	{
		nom: "enveloppe . dp . baie",
		xpath: "deperdition/deperdition_baie_vitree",
		moteur: ({ evalue }) => evalue("enveloppe . dp").baie,
		source: ({ deperdition }) => deperdition.deperdition_baie_vitree,
	},
	{
		nom: "enveloppe . dp . porte",
		xpath: "deperdition/deperdition_porte",
		moteur: ({ evalue }) => evalue("enveloppe . dp").porte,
		source: ({ deperdition }) => deperdition.deperdition_porte,
	},
	{
		nom: "enveloppe . pt",
		xpath: "deperdition/deperdition_pont_thermique",
		moteur: ({ evalue }) => evalue("enveloppe . pt"),
		source: ({ deperdition }) => deperdition.deperdition_pont_thermique,
	},
	{
		nom: "ventilation . hvent",
		xpath: "deperdition/hvent",
		moteur: ({ evalue }) => evalue("ventilation . hvent"),
		source: ({ deperdition }) => deperdition.hvent,
	},
	{
		nom: "ventilation . hperm",
		xpath: "deperdition/hperm",
		moteur: ({ evalue }) => evalue("ventilation . hperm"),
		source: ({ deperdition }) => deperdition.hperm,
	},
	{
		nom: "ventilation . dr",
		xpath: "deperdition/deperdition_renouvellement_air",
		moteur: ({ evalue }) => evalue("ventilation . dr"),
		source: ({ deperdition }) => deperdition.deperdition_renouvellement_air,
		amont: ["ventilation . hvent", "ventilation . hperm"],
	},
	{
		nom: "enveloppe . gv",
		xpath: "deperdition/deperdition_enveloppe",
		moteur: ({ evalue }) => evalue("enveloppe . gv"),
		source: ({ deperdition }) => deperdition.deperdition_enveloppe,
		amont: [
			"enveloppe . dp . mur",
			"enveloppe . dp . plancher bas",
			"enveloppe . dp . plancher haut",
			"enveloppe . dp . baie",
			"enveloppe . dp . porte",
			"enveloppe . pt",
			"ventilation . dr",
		],
	},
	{
		nom: "enveloppe . ubat",
		xpath: "qualite_isolation/ubat",
		moteur: ({ evalue }) => evalue("enveloppe . ubat"),
		source: ({ qualite_isolation }) => qualite_isolation.ubat,
		amont: [
			"enveloppe . dp . mur",
			"enveloppe . dp . plancher bas",
			"enveloppe . dp . plancher haut",
			"enveloppe . dp . baie",
			"enveloppe . dp . porte",
			"enveloppe . pt",
		],
	},

	// --- Apports et besoins
	{
		nom: "ecs . nadeq",
		xpath: "apport_et_besoin/nadeq",
		moteur: ({ evalue }) => evalue("ecs . nadeq"),
		source: ({ apport_et_besoin }) => apport_et_besoin.nadeq,
	},
	{
		nom: "ecs . becs",
		xpath: "apport_et_besoin/besoin_ecs",
		moteur: ({ evalue }) => evalue("ecs . becs").total,
		source: ({ apport_et_besoin }) => apport_et_besoin.besoin_ecs,
		amont: ["ecs . nadeq"],
	},
	{
		nom: "enveloppe . sse",
		xpath: "apport_et_besoin/surface_sud_equivalente",
		moteur: ({ evalue }) => evalue("enveloppe . sse").total,
		source: ({ apport_et_besoin }) => apport_et_besoin.surface_sud_equivalente,
	},
	{
		nom: "chauffage . as",
		xpath: "apport_et_besoin/apport_solaire_ch",
		moteur: ({ evalue }) => evalue("chauffage . as").total,
		source: ({ apport_et_besoin }) => apport_et_besoin.apport_solaire_ch,
		wh: true,
		amont: ["enveloppe . sse"],
	},
	{
		nom: "chauffage . ai",
		xpath: "apport_et_besoin/apport_interne_ch",
		moteur: ({ evalue }) => evalue("chauffage . ai").total,
		source: ({ apport_et_besoin }) => apport_et_besoin.apport_interne_ch,
		wh: true,
		amont: ["ecs . nadeq"],
	},
	{
		nom: "refroidissement . as",
		xpath: "apport_et_besoin/apport_solaire_fr",
		moteur: ({ evalue }) => evalue("refroidissement . as").total,
		source: (sortie) =>
			siRefroidissement(sortie, sortie.apport_et_besoin.apport_solaire_fr),
		wh: true,
		amont: ["enveloppe . sse"],
	},
	{
		nom: "refroidissement . ai",
		xpath: "apport_et_besoin/apport_interne_fr",
		moteur: ({ evalue }) => evalue("refroidissement . ai").total,
		source: (sortie) =>
			siRefroidissement(sortie, sortie.apport_et_besoin.apport_interne_fr),
		wh: true,
		amont: ["ecs . nadeq"],
	},
	{
		nom: "ecs . qdw rec",
		xpath: "apport_et_besoin/pertes_distribution_ecs_recup",
		moteur: ({ evalue }) => evalue("ecs . qdw rec").total,
		source: ({ apport_et_besoin }) =>
			apport_et_besoin.pertes_distribution_ecs_recup,
		wh: true,
		amont: ["ecs . becs"],
	},
	{
		nom: "ecs . qgw rec",
		xpath: "apport_et_besoin/pertes_stockage_ecs_recup",
		moteur: ({ evalue }) => evalue("ecs . qgw rec").total,
		source: ({ apport_et_besoin }) =>
			apport_et_besoin.pertes_stockage_ecs_recup,
		wh: true,
	},
	{
		nom: "chauffage . qgen rec",
		xpath: "apport_et_besoin/pertes_generateur_ch_recup",
		moteur: ({ evalue }) => evalue("chauffage . qgen rec").total,
		source: ({ apport_et_besoin }) =>
			apport_et_besoin.pertes_generateur_ch_recup,
		wh: true,
	},
	{
		nom: "chauffage . bch",
		xpath: "apport_et_besoin/besoin_ch",
		moteur: ({ evalue }) => evalue("chauffage . bch").total,
		source: ({ apport_et_besoin }) => apport_et_besoin.besoin_ch,
		wh: true,
		amont: [
			"enveloppe . gv",
			"chauffage . as",
			"chauffage . ai",
			"ecs . qdw rec",
			"ecs . qgw rec",
			"chauffage . qgen rec",
		],
	},
	{
		nom: "refroidissement . bfr",
		xpath: "apport_et_besoin/besoin_fr",
		moteur: ({ evalue }) => evalue("refroidissement . bfr").total,
		source: (sortie) =>
			siRefroidissement(sortie, sortie.apport_et_besoin.besoin_fr),
		wh: true,
		amont: ["enveloppe . gv", "refroidissement . as", "refroidissement . ai"],
	},

	// --- Consommations d'énergie finale
	{
		nom: "chauffage . caux . gen",
		xpath: "ef_conso/conso_auxiliaire_generation_ch",
		moteur: ({ evalue }) => evalue("chauffage . caux . gen"),
		source: ({ ef_conso }) => ef_conso.conso_auxiliaire_generation_ch,
		amont: ["chauffage . bch"],
	},
	{
		nom: "chauffage . caux . dist",
		xpath: "ef_conso/conso_auxiliaire_distribution_ch",
		moteur: ({ evalue }) => evalue("chauffage . caux . dist"),
		source: ({ ef_conso }) => ef_conso.conso_auxiliaire_distribution_ch,
		amont: ["enveloppe . gv"],
	},
	{
		nom: "ecs . caux . gen",
		xpath: "ef_conso/conso_auxiliaire_generation_ecs",
		moteur: ({ evalue }) => evalue("ecs . caux . gen"),
		source: ({ ef_conso }) => ef_conso.conso_auxiliaire_generation_ecs,
		amont: ["ecs . becs"],
	},
	{
		nom: "ecs . caux . dist",
		xpath: "ef_conso/conso_auxiliaire_distribution_ecs",
		moteur: ({ evalue }) => evalue("ecs . caux . dist"),
		source: ({ ef_conso }) => ef_conso.conso_auxiliaire_distribution_ecs,
		amont: ["ecs . becs"],
	},
	{
		nom: "refroidissement . caux . dist",
		xpath: "ef_conso/conso_auxiliaire_distribution_fr",
		moteur: ({ evalue }) => evalue("refroidissement . caux . dist"),
		source: ({ ef_conso }) => ef_conso.conso_auxiliaire_distribution_fr,
	},
	{
		nom: "ventilation . caux",
		xpath: "ef_conso/conso_auxiliaire_ventilation",
		moteur: ({ evalue }) => evalue("ventilation . caux"),
		source: ({ ef_conso }) => ef_conso.conso_auxiliaire_ventilation,
	},
	{
		nom: "diagnostic . cef . chauffage",
		xpath: "ef_conso/conso_ch",
		moteur: ({ evalue }) => nette(evalue("diagnostic . cef").chauffage),
		source: ({ ef_conso }) => ef_conso.conso_ch,
		amont: ["chauffage . bch"],
	},
	{
		nom: "diagnostic . cef . ecs",
		xpath: "ef_conso/conso_ecs",
		moteur: ({ evalue }) => nette(evalue("diagnostic . cef").ecs),
		source: ({ ef_conso }) => ef_conso.conso_ecs,
		amont: ["ecs . becs"],
	},
	{
		nom: "diagnostic . cef . refroidissement",
		xpath: "ef_conso/conso_fr",
		moteur: ({ evalue }) => nette(evalue("diagnostic . cef").refroidissement),
		source: ({ ef_conso }) => ef_conso.conso_fr,
		amont: ["refroidissement . bfr"],
	},
	{
		nom: "diagnostic . cef . eclairage",
		xpath: "ef_conso/conso_eclairage",
		moteur: ({ evalue }) => nette(evalue("diagnostic . cef").eclairage),
		source: ({ ef_conso }) => ef_conso.conso_eclairage,
	},
	{
		nom: "diagnostic . cef . auxiliaires",
		xpath: "ef_conso/conso_totale_auxiliaire",
		moteur: ({ evalue }) => nette(evalue("diagnostic . cef").auxiliaires),
		source: ({ ef_conso }) => ef_conso.conso_totale_auxiliaire,
		amont: [
			"chauffage . caux . gen",
			"chauffage . caux . dist",
			"ecs . caux . gen",
			"ecs . caux . dist",
			"refroidissement . caux . dist",
			"ventilation . caux",
		],
	},
	{
		nom: "diagnostic . cef",
		xpath: "ef_conso/conso_5_usages",
		moteur: ({ evalue }) => {
			const cef = evalue("diagnostic . cef");
			return (
				nette(cef.chauffage) +
				nette(cef.ecs) +
				nette(cef.refroidissement) +
				nette(cef.eclairage) +
				nette(cef.auxiliaires)
			);
		},
		source: ({ ef_conso }) => ef_conso.conso_5_usages,
		amont: [
			"diagnostic . cef . chauffage",
			"diagnostic . cef . ecs",
			"diagnostic . cef . refroidissement",
			"diagnostic . cef . eclairage",
			"diagnostic . cef . auxiliaires",
		],
	},
	{
		nom: "diagnostic . eges",
		xpath: "emission_ges/emission_ges_5_usages",
		moteur: ({ evalue }) => evalue("diagnostic . eges").total,
		source: ({ emission_ges }) => emission_ges.emission_ges_5_usages,
		amont: ["diagnostic . cef"],
	},
];

/** Écart relatif au-delà duquel une donnée est divergente. */
export const TOLERANCE = 0.05;

/** En deçà, une donnée est considérée nulle. */
const ZERO = 1e-6;

/**
 * Comparaison d'un contrôle.
 *
 * @typedef {object} Comparaison
 * @property {number} moteur
 * @property {number} source convertie dans l'unité du moteur
 * @property {1 | 1000 | 0.001} facteur conversion appliquée à la source
 * @property {"ecart" | "nuls" | "source_nulle" | "moteur_nul" | "non_fini"} cas
 * @property {number} ecart écart relatif à la source, 0 si les deux sont nulles
 */

/**
 * Compare la donnée du moteur à celle d'origine, `null` si elle est absente.
 *
 * Énergies en Wh ou en kWh selon le logiciel : le facteur retenu est celui qui
 * rapproche le plus les deux données. Il est consigné : un facteur constant
 * d'un logiciel à l'autre révèle une erreur d'unité du moteur.
 *
 * @param {Controle} controle
 * @param {Simulation} simulation
 * @param {Sortie} sortie
 * @returns {Comparaison | null}
 */
export function compare(controle, simulation, sortie) {
	const brute = controle.source(sortie);
	if (brute === null || brute === undefined) return null;

	const moteur = controle.moteur(simulation);
	const moteurNul = Math.abs(moteur) < ZERO;
	const sourceNulle = Math.abs(brute) < ZERO;
	const base = { moteur, source: brute, facteur: /** @type {const} */ (1) };

	if (!Number.isFinite(moteur))
		return { ...base, cas: "non_fini", ecart: Infinity };
	if (moteurNul && sourceNulle) return { ...base, cas: "nuls", ecart: 0 };
	if (sourceNulle) return { ...base, cas: "source_nulle", ecart: Infinity };
	if (moteurNul) return { ...base, cas: "moteur_nul", ecart: 1 };

	const facteurs = /** @type {const} */ ([1, 1000, 0.001]);
	const distance = (/** @type {number} */ facteur) =>
		Math.abs(Math.log(Math.abs(moteur / (brute * facteur))));
	const facteur = controle.wh
		? facteurs.reduce((a, b) => (distance(b) < distance(a) ? b : a))
		: 1;
	const source = brute * facteur;

	return {
		moteur,
		source,
		facteur,
		cas: "ecart",
		ecart: Math.abs(moteur - source) / Math.abs(source),
	};
}

/** @param {Comparaison} comparaison */
export const isDivergente = ({ ecart }) => !(ecart <= TOLERANCE);

/**
 * Incohérences internes de la donnée d'origine : ses totaux ne sont pas la
 * somme de leurs composantes. Écartée de la comparaison.
 *
 * @param {Sortie} sortie
 * @returns {string[]}
 */
export function incoherences(sortie) {
	const { deperdition: d, ef_conso: e, emission_ges: g } = sortie;
	const egal = (/** @type {number} */ a, /** @type {number} */ b) =>
		Math.abs(a - b) <= 0.01 * Math.max(Math.abs(a), Math.abs(b), ZERO);

	const motifs = {
		"dr ≠ hvent + hperm": egal(
			d.hvent + d.hperm,
			d.deperdition_renouvellement_air,
		),
		"gv ≠ somme des déperditions": egal(
			d.deperdition_mur +
				d.deperdition_plancher_bas +
				d.deperdition_plancher_haut +
				d.deperdition_baie_vitree +
				d.deperdition_porte +
				d.deperdition_pont_thermique +
				d.deperdition_renouvellement_air,
			d.deperdition_enveloppe,
		),
		"cef ≠ somme des usages": egal(
			e.conso_ch +
				e.conso_ecs +
				e.conso_fr +
				e.conso_eclairage +
				e.conso_totale_auxiliaire,
			e.conso_5_usages,
		),
		"eges de l'éclairage ≠ 0,069 x cef": egal(
			0.069 * e.conso_eclairage,
			g.emission_ges_eclairage,
		),
	};
	return Object.entries(motifs)
		.filter(([, coherent]) => !coherent)
		.map(([motif]) => motif);
}
