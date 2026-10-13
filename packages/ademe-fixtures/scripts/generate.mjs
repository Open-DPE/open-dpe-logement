import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@open-dpe-logement/ademe-parser";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const xmlDir = join(root, "data", "xml");
const jsonDir = join(root, "data", "json");

/**
 * @param {"dpe" | "audit"} type
 */
function generate(type) {
	const sourcedir = join(xmlDir, type);

	const files = existsSync(sourcedir)
		? readdirSync(sourcedir).filter((file) =>
				file.toLowerCase().endsWith(".xml"),
			)
		: [];

	const data = files.map((file) => {
		const xml = readFileSync(join(sourcedir, file), "utf-8");
		return parse(xml);
	});

	writeFileSync(join(jsonDir, `${type}.json`), JSON.stringify(data), {
		encoding: "utf-8",
	});
}

generate("dpe");
generate("audit");
