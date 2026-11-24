import { describe, expect, it } from "vitest";
import { parseLoadArgs } from "../scripts/args.mjs";

const env = { ADEME_CLIENT_ID: "id-env", ADEME_CLIENT_SECRET: "secret-env" };

describe("parseLoadArgs", () => {
	it("applique les valeurs par défaut", () => {
		expect(parseLoadArgs([], env)).toEqual({
			type: "dpe",
			size: 1,
			qs: "version_dpe:>=2",
			seed: expect.any(Number),
			dryRun: false,
			client_id: "id-env",
			client_secret: "secret-env",
		});
	});

	it("n'applique aucun filtre par défaut aux audits (sans champ de version)", () => {
		expect(parseLoadArgs(["--type=audit"], env).qs).toBeNull();
	});

	it("remplace le filtre par défaut par celui du consommateur", () => {
		const qs = "version_dpe:(2.6 OR 2.5)";
		expect(parseLoadArgs([`--qs=${qs}`], env).qs).toBe(qs);
	});

	it("donne priorité aux identifiants passés en argument", () => {
		const args = parseLoadArgs(["--client_id=a", "--client_secret=b"], env);
		expect(args.client_id).toBe("a");
		expect(args.client_secret).toBe("b");
	});

	it("tire une graine différente à chaque exécution", () => {
		const seeds = Array.from({ length: 20 }, () => parseLoadArgs([], env).seed);
		expect(new Set(seeds).size).toBeGreaterThan(1);
	});

	it("lit la graine et le mode simulation", () => {
		const args = parseLoadArgs(["--seed=42", "--dry-run"], env);
		expect(args.seed).toBe(42);
		expect(args.dryRun).toBe(true);
	});

	it("n'exige pas d'identifiants en simulation", () => {
		expect(() => parseLoadArgs(["--dry-run"], {})).not.toThrow();
	});

	it.each([
		["identifiants absents", [], {}],
		["secret absent", ["--client_id=a"], {}],
		["type inconnu", ["--type=neuf"], env],
		["taille nulle", ["--size=0"], env],
		["taille vide", ["--size="], env],
		["taille non numérique", ["--size=abc"], env],
		["taille décimale", ["--size=1.5"], env],
		["taille supérieure au quota journalier", ["--size=10001"], env],
		["graine négative", ["--seed=-1"], env],
		["graine hors plage", ["--seed=1000000"], env],
		["qs vide", ["--qs="], env],
		["argument inconnu", ["--versions=2.6"], env],
	])("rejette : %s", (_, argv, environment) => {
		expect(() => parseLoadArgs(argv, environment)).toThrow();
	});

	// Un en-tête invalide lèverait une erreur native citant la valeur.
	it("rejette un identifiant invalide sans en divulguer la valeur", () => {
		const invalid = { ...env, ADEME_CLIENT_SECRET: "sécret\n" };
		let message = "";
		try {
			parseLoadArgs([], invalid);
		} catch (error) {
			message = (error as Error).message;
		}
		expect(message).toContain("client_secret");
		expect(message).not.toContain("sécret");
	});
});
