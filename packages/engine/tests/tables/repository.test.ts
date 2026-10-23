import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import {
	createTableRepository,
	type TableRepository,
} from "../../src/tables/repository.js";
import {
	SCHEMAS,
	type TableId,
	type Tables,
} from "../../src/tables/schemas.js";
import { NonApplicable } from "../../src/types/index.js";

const DATA = join(
	dirname(fileURLToPath(import.meta.url)),
	"../../src/tables/data",
);

/** Tables réelles nécessaires aux tests, validées par leur schéma. */
const FICHIERS: Partial<Record<TableId, string>> = {
	"chauffage . pn": "chauffage/chauffage.pn.json",
	"chauffage . emission": "chauffage/chauffage.emission.json",
};

let repository: TableRepository;

beforeAll(() => {
	const tables = Object.fromEntries(
		Object.entries(FICHIERS).map(([id, fichier]) => [
			id,
			SCHEMAS[id as TableId].parse(
				JSON.parse(readFileSync(join(DATA, fichier), "utf-8")),
			),
		]),
	);
	repository = createTableRepository(tables as Tables);
});

describe("get", () => {
	it("retourne la table complète", () => {
		expect(repository.get("chauffage . pn")).toHaveLength(24);
	});
});

describe("search", () => {
	it("retourne les lignes satisfaisant les critères", () => {
		const pn = (annee_installation: number) =>
			repository
				.search("chauffage . pn", {
					chaudiere_murale: true,
					pdim: 7,
					annee_installation,
				})
				.map((row) => row.pn);
		expect(pn(2000)).toEqual([18]);
		expect(pn(2010)).toEqual([10]);
	});

	it("respecte les bornes incluses / exclues", () => {
		const pn = (pdim: number) =>
			repository
				.search("chauffage . pn", {
					chaudiere_murale: true,
					annee_installation: 2010,
					pdim,
				})
				.map((row) => row.pn);
		expect(pn(5)).toEqual([5]);
		expect(pn(5.1)).toEqual([10]);
	});

	it("critère omis : toutes les lignes correspondantes, dans l'ordre de la table", () => {
		expect(
			repository
				.search("chauffage . pn", { chaudiere_murale: true, pdim: 7 })
				.map((row) => row.pn),
		).toEqual([18, 10]);
	});

	it("liste et cellule vide (joker)", () => {
		const rows = repository.search("chauffage . emission", {
			type_generateur: "reseau_chaleur",
			type_distribution: "hydraulique",
		});
		// Lignes « hydraulique » et ligne air soufflé dont la distribution est vide.
		expect(rows.map((row) => row.type_emission)).toContain("air_souffle");
		expect(rows.length).toBeGreaterThan(1);
	});

	it("NonApplicable : seules les lignes dont la cellule est vide", () => {
		const rows = repository.search("chauffage . emission", {
			type_generateur: "reseau_chaleur",
			type_distribution: NonApplicable,
		});
		expect(rows.map((row) => row.type_emission)).toEqual(["air_souffle"]);
	});

	it("aucune ligne : tableau vide", () => {
		expect(
			repository.search("chauffage . pn", {
				chaudiere_murale: true,
				pdim: 100,
			}),
		).toEqual([]);
	});

	it("critères typés par table", () => {
		const search = () => {
			repository.search("chauffage . pn", {
				// @ts-expect-error colonne inconnue
				pdim_saisie: 7,
			});
			repository.search("chauffage . pn", {
				// @ts-expect-error plage : un nombre est attendu
				pdim: "7",
			});
			repository.search("chauffage . pn", {
				// @ts-expect-error booléen attendu
				chaudiere_murale: "oui",
			});
		};
		expect(search).not.toThrow();
	});
});
