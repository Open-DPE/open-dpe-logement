import { describe, expect, it } from "vitest";
import {
	type Simulation,
	addScenario,
	createScenario,
	decodeSimulation,
	encodeSimulation,
	mergeSimulation,
	nomDisponible,
	removeScenario,
	renameScenario,
	setGestes,
} from "@/models/simulation";
import {
	DEFAULT_USER,
	type User,
	UserSchema,
	addSimulation,
	importSimulation,
	removeSimulation,
} from "@/models/user";

const simulation = (scenarios = [createScenario("Scénario 1", ["isolation-murs"])]): Simulation => ({
	type: "dpe",
	identifiant: "2330E3002772M",
	nom: "19 Allée des Aubépines 30400 Villeneuve-lès-Avignon",
	scenarios,
});

describe("Scénario", () => {
	it("retire les gestes en double", () => {
		expect(createScenario("S", ["ecs", "ecs", "chauffage"]).gestes).toEqual(["ecs", "chauffage"]);
	});
});

describe("Simulation : fonctions immuables", () => {
	it("ne modifie jamais la simulation d'origine", () => {
		const origine = simulation();
		const copie = structuredClone(origine);
		const id = origine.scenarios[0]!.id;

		addScenario(origine, createScenario("S2"));
		removeScenario(origine, id);
		renameScenario(origine, id, "Nouveau nom");
		setGestes(origine, id, ["ventilation"]);

		expect(origine).toEqual(copie);
	});

	it("renomme, modifie les gestes et supprime un scénario par identifiant", () => {
		const origine = simulation();
		const id = origine.scenarios[0]!.id;

		expect(renameScenario(origine, id, "PAC").scenarios[0]!.nom).toBe("PAC");
		expect(setGestes(origine, id, ["ecs", "ecs"]).scenarios[0]!.gestes).toEqual(["ecs"]);
		expect(removeScenario(origine, id).scenarios).toEqual([]);
	});

	it("propose un nom libre", () => {
		const s = simulation([createScenario("PAC"), createScenario("PAC (2)")]);
		expect(nomDisponible(s, "PAC")).toBe("PAC (3)");
		expect(nomDisponible(s, "VMC")).toBe("VMC");
	});

	it("fusionne une simulation importée : nouveaux identifiants, noms dédoublonnés", () => {
		const existante = simulation();
		const fusion = mergeSimulation(existante, existante);

		expect(fusion.scenarios.map((s) => s.nom)).toEqual(["Scénario 1", "Scénario 1 (2)"]);
		expect(fusion.scenarios[1]!.id).not.toBe(existante.scenarios[0]!.id);
	});
});

describe("Partage", () => {
	it("encode et décode une simulation, accents compris", () => {
		const origine = simulation();
		expect(decodeSimulation(encodeSimulation(origine))).toEqual(origine);
	});

	it("produit un code utilisable dans une URL (base64url)", () => {
		expect(encodeSimulation(simulation())).toMatch(/^[A-Za-z0-9_-]+$/);
	});

	it("rejette un code mal formé ou non conforme", () => {
		expect(decodeSimulation("abc")).toBeNull();
		expect(decodeSimulation(btoa(JSON.stringify({ v: 2 })))).toBeNull();
	});

	it("ignore les gestes inconnus du catalogue", () => {
		const origine = simulation([createScenario("S", ["isolation-murs", "geste-retire"])]);
		expect(decodeSimulation(encodeSimulation(origine))!.scenarios[0]!.gestes).toEqual(["isolation-murs"]);
	});
});

describe("Utilisateur", () => {
	it("n'ajoute pas deux fois la même simulation", () => {
		const user = addSimulation(DEFAULT_USER, simulation());
		expect(addSimulation(user, simulation()).simulations).toHaveLength(1);
	});

	it("supprime une simulation par identifiant", () => {
		const user = addSimulation(DEFAULT_USER, simulation());
		expect(removeSimulation(user, "2330E3002772M").simulations).toEqual([]);
	});

	it("importe : ajoute une simulation nouvelle, fusionne une simulation existante", () => {
		const ajout = importSimulation(DEFAULT_USER, simulation());
		expect(ajout.simulations).toHaveLength(1);

		const fusion = importSimulation(ajout, simulation());
		expect(fusion.simulations).toHaveLength(1);
		expect(fusion.simulations[0]!.scenarios).toHaveLength(2);
	});

	it("rejette l'ancien format du store, non versionné", () => {
		const ancien = { scenario: null, diagnostic: {}, simulation: null, gestes: [] };
		expect(UserSchema.safeParse(ancien).success).toBe(false);
		const actuel: User = { version: 1, simulations: [simulation()] };
		expect(UserSchema.safeParse(actuel).success).toBe(true);
	});
});

describe("Corrections de la revue", () => {
	it("le store écarte une simulation invalide sans effacer les autres", async () => {
		const { decodeUser } = await import("@/models/user");
		const valeur = JSON.stringify({ version: 1, simulations: [simulation(), { type: "dpe", identifiant: "x" }] });
		expect(decodeUser(valeur)!.simulations).toHaveLength(1);
		expect(decodeUser(JSON.stringify({ version: 2, simulations: [] }))).toBeNull();
		expect(decodeUser("pas du JSON")).toBeNull();
	});

	it("régénère les identifiants des scénarios importés", () => {
		const importee = simulation([
			{ id: "meme-id", nom: "A", gestes: [] },
			{ id: "meme-id", nom: "A", gestes: [] },
		]);
		const [ajoutee] = importSimulation(DEFAULT_USER, importee).simulations;
		const ids = ajoutee!.scenarios.map((s) => s.id);
		expect(new Set(ids).size).toBe(2);
		expect(ids).not.toContain("meme-id");
		expect(ajoutee!.scenarios.map((s) => s.nom)).toEqual(["A", "A (2)"]);
	});

	it("normalise la casse du numéro d'un lien de partage", () => {
		const code = encodeSimulation({ ...simulation(), identifiant: "2330e3002772m" });
		expect(decodeSimulation(code)!.identifiant).toBe("2330E3002772M");
	});
});
