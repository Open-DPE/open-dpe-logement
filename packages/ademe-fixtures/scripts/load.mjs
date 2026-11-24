// @ts-check
/**
 * Crée des fixtures depuis l'open data de l'ADEME.
 *
 * Usage : npm run load -- --type=dpe --size=1000 --qs="version_dpe:(2.6 OR 2.5)"
 */
import { fetchXML } from "@open-dpe-logement/ademe-client";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseLoadArgs } from "./args.mjs";
import {
	downloadFixtures,
	MAX_REQUESTS_PER_DAY,
	RATE_LIMITS,
} from "./download.mjs";
import { listFixtures } from "./fixtures.mjs";
import { createLimiter } from "./limiter.mjs";
import { fetchPool } from "./opendata.mjs";

/** Part de réserve du pool, pour remplacer les ressources indisponibles. */
const RESERVE_RATIO = 1.2;

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const datadir = join(root, "data");

/** Charge le fichier `.env` à la racine du monorepo, s'il existe. */
function loadEnv() {
	try {
		process.loadEnvFile?.(join(root, "..", "..", ".env"));
	} catch (error) {
		if (/** @type {NodeJS.ErrnoException} */ (error).code !== "ENOENT")
			throw error;
	}
}

async function main() {
	loadEnv();
	const { type, size, qs, seed, dryRun, client_id, client_secret } =
		parseLoadArgs(process.argv.slice(2), process.env);

	const exclude = await listFixtures(datadir, type);
	const { total, ids } = await fetchPool({
		type,
		qs,
		seed,
		size: Math.min(Math.ceil(size * RESERVE_RATIO), MAX_REQUESTS_PER_DAY),
		exclude,
	});

	console.log(`Type              : ${type}`);
	console.log(`Filtre            : ${qs ?? "aucun"}`);
	console.log(`Graine            : ${seed}`);
	console.log(`Lignes open data  : ${total}`);
	console.log(`Fixtures présentes: ${exclude.size}`);
	console.log(`Pool              : ${ids.length} (réserve comprise)`);
	if (ids.length < size)
		console.warn(`Pool inférieur au nombre demandé (${size})`);
	if (dryRun) return;

	const report = await downloadFixtures({
		ids,
		size,
		directory: join(datadir, type),
		fetchXML: (id) =>
			fetchXML({ type, id, options: { client_id, client_secret } }),
		acquire: createLimiter(RATE_LIMITS),
		onProgress: (created) => {
			if (created % 100 === 0) console.log(`${created}/${size}`);
		},
	});

	console.log(`\nFixtures créées   : ${report.created}/${size}`);
	console.log(`Introuvables      : ${report.notFound.length}`);
	console.log(`En échec          : ${report.failed.length}`);
	for (const { id, reason } of report.failed)
		console.log(`- ${id} : ${reason}`);
	if (report.stopped !== null) console.error(`Arrêt : ${report.stopped}`);
	if (report.created < size) process.exitCode = 1;
}

try {
	await main();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
}
