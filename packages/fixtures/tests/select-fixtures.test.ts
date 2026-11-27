import { describe, expect, it, vi } from "vitest";
import type { Fixture as Source } from "@open-dpe-logement/ademe-fixtures";
import {
	type Criteria,
	type FixtureDPE,
	convertAudit,
	convertDPE,
	selectFixtures,
} from "../src/select-fixtures.js";

/** Sélection, sur des sources et une conversion factices. */

const source = (id: string, version = "2.4"): Source => ({
	id,
	xml: `<dpe><enum_version_id>${version}</enum_version_id></dpe>`,
});

const SOURCES = Array.from({ length: 100 }, (_, index) =>
	source(
		`21${String(index).padStart(3, "0")}`,
		index % 2 === 0 ? "2.4" : "2.6",
	),
);

const fixture = ({ id }: Source) => ({ id }) as FixtureDPE;

const convert = (value: Source) => [fixture(value)];

const select = (
	criteria: Criteria<FixtureDPE>,
	sources = SOURCES,
	conversion: (value: Source) => Iterable<FixtureDPE> = convert,
) => selectFixtures(sources, conversion, criteria).map(({ id }) => id);

describe("Nombre", () => {
	it("retient 100 fixtures par défaut", () => {
		expect(select({})).toHaveLength(100);
	});

	it("retient le nombre demandé, sans convertir les suivantes", () => {
		const spy = vi.fn(convert);
		expect(select({ size: 7 }, SOURCES, spy)).toHaveLength(7);
		expect(spy).toHaveBeenCalledTimes(7);
	});

	it("retient l'ensemble du corpus", () => {
		expect(select({ size: Infinity })).toHaveLength(SOURCES.length);
	});

	it("remplace une source qui ne produit aucune fixture", () => {
		const [first] = select({ size: 1 });
		const ids = select({ size: 5 }, SOURCES, (value) =>
			value.id === first ? [] : convert(value),
		);
		expect(ids).toHaveLength(5);
		expect(ids).not.toContain(first);
	});

	it("limite le nombre de fixtures issues d'une même source", () => {
		const ids = select({ size: 3 }, SOURCES, (value) =>
			Array.from({ length: 5 }, () => fixture(value)),
		);
		expect(ids).toHaveLength(3);
	});

	it.each([0, -1, NaN])("rejette le nombre %s", (size) => {
		expect(() => select({ size })).toThrow(RangeError);
	});

	it("lève une erreur si le corpus est insuffisant", () => {
		expect(() => select({ size: 101 })).toThrow(
			"Corpus insuffisant : 100 fixture(s) sur 101",
		);
	});

	it("lève une erreur si aucune fixture n'est retenue", () => {
		expect(() => select({ size: Infinity }, [])).toThrow("Corpus insuffisant");
	});
});

describe("Tirage", () => {
	it("est déterministe, quel que soit l'ordre des sources", () => {
		expect(select({ size: 20 }, [...SOURCES].reverse())).toEqual(
			select({ size: 20 }),
		);
	});

	it("prolonge l'échantillon quand le nombre augmente", () => {
		expect(select({ size: 20 }).slice(0, 5)).toEqual(select({ size: 5 }));
	});

	it("change avec la graine", () => {
		expect(select({ size: 20, seed: 1 })).not.toEqual(select({ size: 20 }));
	});

	it("conserve l'ordre des sources présentes quand le corpus est complété", () => {
		const added = [source("2200A"), source("2200B"), source("2200C")];
		const ids = select({ size: Infinity }, [...SOURCES, ...added]);
		expect(ids.filter((id) => !id.startsWith("2200"))).toEqual(
			select({ size: Infinity }),
		);
	});

	it("est réparti sur le corpus", () => {
		// Attendu 10 par dizaine d'identifiants : un tirage des premiers en
		// donnerait 50 dans la première moitié
		const ids = select({ size: 50 });
		const debut = ids.filter((id) => id < "21050").length;
		expect(debut).toBeGreaterThan(10);
		expect(debut).toBeLessThan(40);
	});
});

describe("Critères", () => {
	it("écarte les autres versions sans les convertir", () => {
		const spy = vi.fn(convert);
		expect(
			select({ size: Infinity, versions: ["2.6"] }, SOURCES, spy),
		).toHaveLength(50);
		expect(spy).toHaveBeenCalledTimes(50);
	});

	it("distingue les versions de même préfixe", () => {
		const sources = [source("A", "2"), source("B", "2.1")];
		expect(select({ size: Infinity, versions: ["2"] }, sources)).toEqual(["A"]);
	});

	it("applique le filtre aux fixtures converties", () => {
		const ids = select({
			size: 5,
			filter: ({ id }) => id.endsWith("0"),
		});
		expect(ids).toHaveLength(5);
		expect(ids.every((id) => id.endsWith("0"))).toBe(true);
	});
});

describe.each([
	["convertDPE", convertDPE],
	["convertAudit", convertAudit],
])("%s", (_, conversion) => {
	it("écarte une source non conforme", () => {
		expect([...conversion({ id: "A", xml: "<dpe><a>1</a></dpe>" })]).toEqual(
			[],
		);
	});

	it("lève une erreur si le XML est mal formé", () => {
		expect(() => [...conversion({ id: "A", xml: "<dpe>" })]).toThrow(Error);
	});
});
