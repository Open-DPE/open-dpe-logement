// @ts-check
import { readdir, rm } from "node:fs/promises";
import { join, parse } from "node:path";

/**
 * Supprime les fixtures XML de `<datadir>/dpe` et `<datadir>/audit`. Les autres
 * fichiers (`.gitkeep`...) et les dossiers sont conservés.
 *
 * @param {string} datadir
 * @returns {Promise<{ dpe: number, audit: number }>} Nombre de fixtures supprimées par type
 */
export async function clearFixtures(datadir) {
	return {
		dpe: await clearDirectory(join(datadir, "dpe")),
		audit: await clearDirectory(join(datadir, "audit")),
	};
}

/**
 * Numéros des fixtures présentes pour un type.
 *
 * @param {string} datadir
 * @param {"dpe" | "audit"} type
 * @returns {Promise<Set<string>>}
 */
export async function listFixtures(datadir, type) {
	const files = await readFixtureFiles(join(datadir, type));
	return new Set(files.map((file) => parse(file).name));
}

/**
 * @param {string} directory
 * @returns {Promise<number>}
 */
async function clearDirectory(directory) {
	const files = await readFixtureFiles(directory);
	await Promise.all(files.map((file) => rm(join(directory, file))));
	return files.length;
}

/**
 * Fichiers XML du dossier, aucun si le dossier n'existe pas.
 *
 * @param {string} directory
 * @returns {Promise<string[]>}
 */
async function readFixtureFiles(directory) {
	try {
		const entries = await readdir(directory, { withFileTypes: true });
		return entries
			.filter(
				(entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".xml"),
			)
			.map((entry) => entry.name);
	} catch (error) {
		if (/** @type {NodeJS.ErrnoException} */ (error).code === "ENOENT")
			return [];
		throw error;
	}
}
