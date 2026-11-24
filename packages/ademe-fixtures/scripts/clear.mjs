// @ts-check
/**
 * Supprime les fixtures locales du dossier `data`.
 *
 * Usage : npm run clear
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { clearFixtures } from "./fixtures.mjs";

const datadir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
const { dpe, audit } = await clearFixtures(datadir);

console.log(`Fixtures supprimées : ${dpe} DPE, ${audit} audit(s)`);
