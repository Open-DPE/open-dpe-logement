// @ts-check
import { parseArgs } from "node:util";
import { MAX_REQUESTS_PER_DAY } from "./download.mjs";
import { RAND_RANGE } from "./opendata.mjs";

/**
 * @typedef {object} LoadArgs
 * @property {"dpe" | "audit"} type
 * @property {number} size Nombre de fixtures à créer
 * @property {string | null} qs Filtre open data, `null` sans filtre
 * @property {number} seed Point de départ du tirage
 * @property {boolean} dryRun
 * @property {string} client_id
 * @property {string} client_secret
 */

/**
 * Filtre par défaut. DPE : les versions 1 et 1.1 ne sont pas supportées. Audit :
 * l'open data ne publie pas la version.
 */
const DEFAULT_QS = { dpe: "version_dpe:>=2", audit: null };

/**
 * @param {string[]} argv
 * @param {Record<string, string | undefined>} env
 * @returns {LoadArgs}
 */
export function parseLoadArgs(argv, env) {
	const { values } = parseArgs({
		args: argv,
		options: {
			type: { type: "string", default: "dpe" },
			size: { type: "string", default: "1" },
			qs: { type: "string" },
			seed: { type: "string" },
			"dry-run": { type: "boolean", default: false },
			client_id: { type: "string" },
			client_secret: { type: "string" },
		},
	});

	const { type } = values;
	if (type !== "dpe" && type !== "audit")
		throw new Error("--type : dpe ou audit attendu");
	if (values.qs?.trim() === "") throw new Error("--qs : filtre vide");

	const dryRun = values["dry-run"];
	return {
		type,
		size: integer("--size", values.size, 1, MAX_REQUESTS_PER_DAY),
		qs: values.qs ?? DEFAULT_QS[type],
		seed:
			values.seed === undefined
				? Math.floor(Math.random() * RAND_RANGE)
				: integer("--seed", values.seed, 0, RAND_RANGE - 1),
		dryRun,
		client_id: credential(
			"client_id",
			values.client_id ?? env["ADEME_CLIENT_ID"],
			dryRun,
		),
		client_secret: credential(
			"client_secret",
			values.client_secret ?? env["ADEME_CLIENT_SECRET"],
			dryRun,
		),
	};
}

/**
 * @param {string} name
 * @param {string} value
 * @param {number} min
 * @param {number} max
 */
function integer(name, value, min, max) {
	const number = Number(value);
	if (!/^\d+$/.test(value) || number < min || number > max)
		throw new Error(`${name} : entier entre ${min} et ${max} attendu`);
	return number;
}

/**
 * Seuls les caractères admis dans un en-tête HTTP sont acceptés : au-delà,
 * l'erreur native levée à l'envoi citerait la valeur de l'identifiant.
 *
 * @param {string} name
 * @param {string | undefined} value
 * @param {boolean} optional
 */
function credential(name, value, optional) {
	if (!value) {
		if (optional) return "";
		throw new Error(
			`${name} requis : --${name} ou ADEME_${name.toUpperCase()} dans le fichier .env`,
		);
	}
	if (!/^[\x21-\x7e]+$/.test(value))
		throw new Error(`${name} : caractères non admis`);
	return value;
}
