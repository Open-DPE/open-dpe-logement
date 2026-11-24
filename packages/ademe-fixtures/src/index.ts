import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type Fixture, readFixtures } from "./read-fixtures.js";

export type { Fixture };

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

export async function loadFixtures(type: "dpe" | "audit"): Promise<Fixture[]> {
	return await readFixtures(join(root, type));
}
