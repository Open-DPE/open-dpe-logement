import { HttpError } from "@open-dpe-logement/ademe-client";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { downloadFixtures } from "../scripts/download.mjs";

let directory: string;

beforeEach(async () => {
	directory = await mkdtemp(join(tmpdir(), "ademe-fixtures-"));
});

afterEach(async () => {
	await rm(directory, { recursive: true, force: true });
});

const xml = (id: string) => `<dpe><numero_dpe>${id}</numero_dpe></dpe>`;
const ids = (n: number) => Array.from({ length: n }, (_, i) => `DPE${i}`);
const timeout = () => new DOMException("délai", "TimeoutError");

/** API simulée, avec le nombre d'appels par identifiant. */
function api(handler: (id: string, call: number) => string | Promise<string>) {
	const calls = new Map<string, number>();
	const fetchXML = async (id: string) => {
		const call = (calls.get(id) ?? 0) + 1;
		calls.set(id, call);
		return handler(id, call);
	};
	return { fetchXML, calls };
}

const run = (
	fetchXML: (id: string) => Promise<string>,
	options: Partial<Parameters<typeof downloadFixtures>[0]> = {},
) =>
	downloadFixtures({
		ids: ids(3),
		size: 3,
		directory,
		fetchXML,
		acquire: async () => {},
		sleep: async () => {},
		...options,
	});

describe("downloadFixtures", () => {
	it("écrit le XML brut sous le numéro de la ressource", async () => {
		const report = await run(api(xml).fetchXML);
		expect(report).toEqual({
			created: 3,
			notFound: [],
			failed: [],
			stopped: null,
		});
		expect((await readdir(directory)).sort()).toEqual([
			"DPE0.xml",
			"DPE1.xml",
			"DPE2.xml",
		]);
		expect(await readFile(join(directory, "DPE1.xml"), "utf-8")).toBe(
			xml("DPE1"),
		);
	});

	it("s'arrête au nombre demandé sans consommer la réserve", async () => {
		const { fetchXML, calls } = api(xml);
		const report = await run(fetchXML, { ids: ids(20), size: 5 });
		expect(report.created).toBe(5);
		expect(calls.size).toBe(5);
	});

	it("remplace une ressource introuvable par la réserve", async () => {
		const { fetchXML, calls } = api((id) => {
			if (id === "DPE0") throw new HttpError(404, "introuvable");
			return xml(id);
		});
		const report = await run(fetchXML, { ids: ids(4) });
		expect(report.created).toBe(3);
		expect(report.notFound).toEqual(["DPE0"]);
		expect(calls.get("DPE0")).toBe(1);
	});

	it.each([
		["quota dépassé", () => new HttpError(429, "quota")],
		["erreur serveur", () => new HttpError(503, "indisponible")],
		["délai dépassé", timeout],
		["erreur réseau", () => new TypeError("fetch failed")],
		["réponse de passerelle non JSON", () => new SyntaxError("JSON")],
	])("relance après : %s", async (_, error) => {
		const { fetchXML, calls } = api((id, call) => {
			if (id === "DPE0" && call < 3) throw error();
			return xml(id);
		});
		expect((await run(fetchXML)).created).toBe(3);
		expect(calls.get("DPE0")).toBe(3);
	});

	it("soumet chaque tentative au limiteur", async () => {
		let acquired = 0;
		const { fetchXML } = api((id, call) => {
			if (id === "DPE0" && call === 1) throw timeout();
			return xml(id);
		});
		await run(fetchXML, {
			acquire: async () => {
				acquired++;
			},
		});
		expect(acquired).toBe(4);
	});

	it("abandonne une ressource après plusieurs tentatives et la remplace", async () => {
		const { fetchXML, calls } = api((id) => {
			if (id === "DPE0") throw timeout();
			return xml(id);
		});
		const report = await run(fetchXML, { ids: ids(4) });
		expect(report.created).toBe(3);
		expect(report.failed).toEqual([{ id: "DPE0", reason: "TimeoutError" }]);
		expect(calls.get("DPE0")).toBe(4);
	});

	it("ne relance pas une requête refusée (400)", async () => {
		const { fetchXML, calls } = api((id) => {
			if (id === "DPE0") throw new HttpError(400, "invalide");
			return xml(id);
		});
		const report = await run(fetchXML, { ids: ids(4) });
		expect(report.failed).toEqual([
			{ id: "DPE0", reason: "HTTP 400 : invalide" },
		]);
		expect(calls.get("DPE0")).toBe(1);
	});

	it.each([401, 403])(
		"s'arrête sur des identifiants refusés (%i)",
		async (code) => {
			const { fetchXML, calls } = api(() => {
				throw new HttpError(code, "refusé");
			});
			const report = await run(fetchXML, {
				ids: ids(50),
				size: 50,
				concurrency: 1,
			});
			expect(report.stopped).toContain("identifiants");
			expect(calls.size).toBe(1);
		},
	);

	it("s'arrête après des échecs consécutifs (API indisponible, quota)", async () => {
		const { fetchXML, calls } = api(() => {
			throw new HttpError(429, "quota");
		});
		const report = await run(fetchXML, {
			ids: ids(50),
			size: 50,
			concurrency: 1,
		});
		expect(report.stopped).toContain("consécutifs");
		expect(calls.size).toBe(5);
	});

	it("ne s'arrête pas sur des échecs isolés", async () => {
		const { fetchXML } = api((id) => {
			if (Number(id.slice(3)) % 2) throw timeout();
			return xml(id);
		});
		const report = await run(fetchXML, {
			ids: ids(40),
			size: 20,
			concurrency: 1,
		});
		expect(report.stopped).toBeNull();
		expect(report.created).toBe(20);
	});

	it("s'arrête au budget de requêtes, relances comprises", async () => {
		const { fetchXML } = api((id, call) => {
			if (call === 1) throw timeout();
			return xml(id);
		});
		const report = await run(fetchXML, {
			ids: ids(50),
			size: 50,
			concurrency: 1,
			maxRequests: 10,
		});
		expect(report.created).toBe(5);
		expect(report.stopped).toContain("10 requêtes");
	});

	// `fetchXML` ne contrôle pas le contenu d'une réponse 200.
	it("rejette une réponse sans rapport avec la ressource", async () => {
		const { fetchXML } = api((id) =>
			id === "DPE0" ? "<html>maintenance</html>" : xml(id),
		);
		const report = await run(fetchXML);
		expect(report.failed).toEqual([
			{ id: "DPE0", reason: "contenu inattendu" },
		]);
		expect(await readdir(directory)).not.toContain("DPE0.xml");
	});

	// Le message d'une erreur native peut contenir les identifiants.
	it("ne divulgue pas le message d'une erreur native", async () => {
		const { fetchXML } = api(() => {
			throw new TypeError("invalid header: MON_SECRET");
		});
		const report = await run(fetchXML);
		expect(report.failed).toHaveLength(3);
		expect(JSON.stringify(report)).not.toContain("MON_SECRET");
	});

	it("propage une erreur inattendue", async () => {
		const { fetchXML } = api(() => {
			throw new RangeError("bug");
		});
		await expect(run(fetchXML)).rejects.toThrow(RangeError);
	});

	it("limite les téléchargements simultanés", async () => {
		let active = 0;
		let max = 0;
		const { fetchXML } = api(async (id) => {
			max = Math.max(max, ++active);
			await new Promise((resolve) => setTimeout(resolve, 2));
			active--;
			return xml(id);
		});
		await run(fetchXML, { ids: ids(30), size: 30, concurrency: 4 });
		expect(max).toBe(4);
	});

	it("crée le dossier de destination s'il est absent", async () => {
		const target = join(directory, "audit");
		await run(api(xml).fetchXML, { directory: target });
		expect(await readdir(target)).toHaveLength(3);
	});

	it("n'altère pas les fixtures présentes", async () => {
		await writeFile(join(directory, "AUTRE.xml"), "existant");
		await run(api(xml).fetchXML);
		expect(await readFile(join(directory, "AUTRE.xml"), "utf-8")).toBe(
			"existant",
		);
	});
});
