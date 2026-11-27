import { afterAll, describe, expect, it, vi } from "vitest";
import {
	type Diagnostic,
	Scenario,
	ValidationError,
	createContext,
	enveloppe,
	fetchDPE,
	mapDPE,
	parseDiagnostic,
	parseDiagnosticDto,
	rules,
	serializeDiagnostic,
} from "../src/index.js";
import { attempt, loadSample, stubFetch } from "./helpers.js";

/** Parcours complet : récupération, conversion, échange JSON, calcul. */

const options = { client_id: "id", client_secret: "secret" };

const diagnostics: Diagnostic[] = [];
for (const { id, xml } of await loadSample("dpe", 20)) {
	stubFetch(xml);
	const dpe = await fetchDPE(id, options);
	const { data } = attempt(() => mapDPE(dpe));
	if (data) diagnostics.push(data);
}

const calcule = (
	situation: Diagnostic,
	scenario: Scenario = Scenario.conventionnel,
) => {
	const simulation = createContext(situation, scenario);
	return {
		cef: simulation.evalue("diagnostic . cef"),
		cep_m2: simulation.evalue("diagnostic . cep . m²"),
		eges_m2: simulation.evalue("diagnostic . eges . m²"),
		etiquette_energie: simulation.evalue("diagnostic . etiquette energie"),
	};
};

afterAll(() => {
	vi.unstubAllGlobals();
});

describe("Parcours", () => {
	it("dispose de diagnostics convertis", () => {
		expect(diagnostics.length).toBeGreaterThan(0);
	});

	it("calcule les données d'un diagnostic", () => {
		for (const diagnostic of diagnostics) {
			const { cep_m2, eges_m2 } = calcule(diagnostic);
			expect(Number.isFinite(cep_m2)).toBe(true);
			expect(Number.isFinite(eges_m2)).toBe(true);
		}
	});

	it("obtient le même résultat après un échange JSON", () => {
		for (const diagnostic of diagnostics) {
			const json = JSON.stringify(serializeDiagnostic(diagnostic));
			expect(calcule(parseDiagnostic(JSON.parse(json)))).toEqual(
				calcule(diagnostic),
			);
		}
	});

	it("valide un diagnostic sans lier les entités", () => {
		const dto = serializeDiagnostic(diagnostics[0]!);
		expect(parseDiagnosticDto(dto)).toEqual(dto);
	});

	it("rejette une donnée invalide", () => {
		const { error } = attempt(() => parseDiagnostic({}));
		expect(error).toBeInstanceOf(ValidationError);
		expect((error as ValidationError).issues.length).toBeGreaterThan(0);
	});

	it("prend en compte le scénario", () => {
		const [diagnostic] = diagnostics;
		expect(calcule(diagnostic!, Scenario.depensier).cef.total).toBeGreaterThan(
			calcule(diagnostic!).cef.total,
		);
	});

	it("consulte une règle scopée et ses métadonnées", () => {
		const [diagnostic] = diagnostics;
		const [mur] = diagnostic!.enveloppe.murs;
		const simulation = createContext(diagnostic!);

		expect(enveloppe.paroi.isMur(mur!)).toBe(true);
		expect(simulation.evalue("enveloppe . mur . u", mur!)).toBeGreaterThan(0);
		expect(rules["enveloppe . mur . u"].titre).not.toBe("");
	});
});
