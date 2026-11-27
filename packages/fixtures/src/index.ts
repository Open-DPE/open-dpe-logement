import { loadFixtures as loadSources } from "@open-dpe-logement/ademe-fixtures";
import {
	type Criteria,
	type FixtureAudit,
	type FixtureDPE,
	convertAudit,
	convertDPE,
	selectFixtures,
} from "./select-fixtures.js";

export type {
	Fixture,
	FixtureAudit,
	FixtureDPE,
	LogementAudit,
} from "./select-fixtures.js";

export type OptionsDPE = Criteria<FixtureDPE> & { type?: "dpe" };
export type OptionsAudit = Criteria<FixtureAudit> & { type: "audit" };

/**
 * Charge des diagnostics valides, convertis à la volée depuis `ademe-fixtures`.
 *
 * @throws {RangeError} `size` négatif ou nul
 * @throws {Error} corpus insuffisant, XML mal formé ou défaut du mapper
 */
export async function loadFixtures(options?: OptionsDPE): Promise<FixtureDPE[]>;
export async function loadFixtures(
	options: OptionsAudit,
): Promise<FixtureAudit[]>;
export async function loadFixtures(
	options: OptionsDPE | OptionsAudit = {},
): Promise<FixtureDPE[] | FixtureAudit[]> {
	if (options.type === "audit") {
		return selectFixtures(await loadSources("audit"), convertAudit, options);
	}
	return selectFixtures(await loadSources("dpe"), convertDPE, options);
}
