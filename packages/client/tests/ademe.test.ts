import { afterEach, describe, expect, it, vi } from "vitest";
import {
	AdemeValidationError,
	HttpError,
	ValidationError,
	fetchAudit,
	fetchDPE,
	mapAudit,
	mapDPE,
} from "../src/index.js";
import { attempt, loadSample, stubFetch } from "./helpers.js";

const options = { client_id: "id", client_secret: "secret" };

const DPE = await loadSample("dpe", 30);
const AUDITS = await loadSample("audit", 10);

const getDPE = (index = 0) => {
	stubFetch(DPE[index]!.xml);
	return fetchDPE(DPE[index]!.id, options);
};

const getAudit = (index = 0) => {
	stubFetch(AUDITS[index]!.xml);
	return fetchAudit(AUDITS[index]!.id, options);
};

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("fetchDPE / fetchAudit", () => {
	it("retourne le DPE demandé", async () => {
		const { id, xml } = DPE[0]!;
		const fetchMock = stubFetch(xml);
		const dpe = await fetchDPE(id, options);

		expect(dpe.numero_dpe).toBe(id);
		expect(fetchMock).toHaveBeenCalledOnce();
		expect(fetchMock.mock.calls[0]![0]).toContain(`/dpe/${id}/`);
		expect(fetchMock.mock.calls[0]![1].headers).toEqual(options);
	});

	it("retourne l'Audit demandé", async () => {
		const { id, xml } = AUDITS[0]!;
		const fetchMock = stubFetch(xml);
		const audit = await fetchAudit(id, options);

		expect(audit.numero_audit).toBe(id);
		expect(fetchMock).toHaveBeenCalledOnce();
		expect(fetchMock.mock.calls[0]![0]).toContain(`/audits/${id}/`);
		expect(fetchMock.mock.calls[0]![1].headers).toEqual(options);
	});

	describe.each([
		["fetchDPE", fetchDPE],
		["fetchAudit", fetchAudit],
	])("%s", (_, fetchRessource) => {
		const failure = () =>
			fetchRessource("id", options).then(
				() => expect.fail("succès inattendu"),
				(error: unknown) => error,
			);

		it("lève l'erreur documentée de l'API", async () => {
			const errorDetails = { code: 404, reason: "r", message: "introuvable" };
			stubFetch(JSON.stringify({ success: false, errorDetails }), 404);

			const error = await failure();
			expect(error).toBeInstanceOf(HttpError);
			expect(error).toMatchObject({ code: 404, message: "introuvable" });
		});

		it("lève une AdemeValidationError si la donnée n'est pas conforme", async () => {
			stubFetch("<racine><champ>1</champ></racine>");

			const error = await failure();
			expect(error).toBeInstanceOf(AdemeValidationError);
			expect(error).not.toBeInstanceOf(ValidationError);
		});

		it("lève une erreur si le XML est mal formé", async () => {
			stubFetch("<dpe><numero_dpe>");

			const error = await failure();
			expect(error).toBeInstanceOf(Error);
			expect(error).not.toBeInstanceOf(AdemeValidationError);
		});
	});
});

describe("mapDPE", () => {
	it("convertit un DPE en diagnostic, ou lève une ValidationError", async () => {
		let converted = 0;
		for (const index of DPE.keys()) {
			const dpe = await getDPE(index);
			const { data, error } = attempt(() => mapDPE(dpe));

			if (data) {
				converted++;
				expect(data.reference).toBe(dpe.numero_dpe.toLowerCase());
			} else {
				expect(error).toBeInstanceOf(ValidationError);
			}
		}
		expect(converted).toBeGreaterThan(0);
	});

	it("lève une ValidationError si le DPE est incompatible", async () => {
		const dpe = await getDPE();
		dpe.logement.caracteristique_generale.hsp = -1;

		const { error } = attempt(() => mapDPE(dpe));
		expect(error).toBeInstanceOf(ValidationError);
		expect(error).not.toBeInstanceOf(AdemeValidationError);
	});

	it("ne modifie pas le DPE", async () => {
		const dpe = await getDPE();
		const before = structuredClone(dpe);

		attempt(() => mapDPE(dpe));
		expect(dpe).toEqual(before);
	});
});

describe("mapAudit", () => {
	it("convertit chaque logement en diagnostic, ou lève une ValidationError", async () => {
		const references: string[] = [];
		for (const index of AUDITS.keys()) {
			const audit = await getAudit(index);
			for (const logement of audit.logement_collection) {
				const { data, error } = attempt(() => mapAudit(audit, logement));

				if (data) {
					references.push(data.reference);
					expect(data.reference).toContain(audit.numero_audit.toLowerCase());
				} else {
					expect(error).toBeInstanceOf(ValidationError);
				}
			}
		}
		expect(references.length).toBeGreaterThan(0);
		// Un diagnostic distinct par logement
		expect(new Set(references).size).toBe(references.length);
	});

	it("l'échec d'un logement est sans effet sur les autres", async () => {
		const audit = await getAudit();
		const [first, ...others] = audit.logement_collection;
		const mapOthers = () =>
			others.map((logement) => attempt(() => mapAudit(audit, logement)).data);

		const before = mapOthers();
		first!.caracteristique_generale.hsp = -1;

		const { error } = attempt(() => mapAudit(audit, first!));
		expect(error).toBeInstanceOf(ValidationError);
		expect(mapOthers()).toEqual(before);
	});
});
