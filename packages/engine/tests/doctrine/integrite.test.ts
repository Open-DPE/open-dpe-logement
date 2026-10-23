import { describe, it, expect } from "vitest";
import { load as loadYaml } from "js-yaml";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Intégrité référentielle de `doctrine/formules/*.yaml`.
 *
 * Chaque règle doctrinale déclare ses `dependances` sous forme d'identifiants.
 * Rien ne garantit jusqu'ici que ces identifiants existent : un renommage
 * (§3.1) laisse des références pendantes que rien ne signale. Ces tests
 * verrouillent l'état actuel — les orphelines connues sont listées
 * explicitement, toute nouvelle rupture fait échouer la suite.
 *
 * Voir le recensement des écarts, §3.6.
 */

const DOCTRINE = resolve(import.meta.dirname, "../../../../doctrine/formules");

type Regle = { id?: string; dependances?: string[] };
type Entree = { fichier: string; cle: string; regle: Regle };

function chargeDoctrine(): Entree[] {
	const entrees: Entree[] = [];
	for (const fichier of readdirSync(DOCTRINE)) {
		if (!fichier.endsWith(".yaml") || fichier === "regles.schema.yaml") continue;
		const contenu = loadYaml(
			readFileSync(resolve(DOCTRINE, fichier), "utf8"),
		) as Record<string, Regle> | null;
		for (const [cle, regle] of Object.entries(contenu ?? {})) {
			if (regle === null || typeof regle !== "object") continue;
			entrees.push({ fichier, cle, regle });
		}
	}
	return entrees;
}

/**
 * Dépendances pointant vers un identifiant qui n'existe pas dans la doctrine.
 * Trois familles, toutes à trancher :
 *
 * - le pendant `aue` des identifiants `aiu` n'est pas déclaré, alors que
 *   `enveloppe.local_non_chauffe.isolation_aue` le référence et que le code
 *   l'implémente ;
 * - des renommages non répercutés dans les `dependances`
 *   (`enveloppe.sdep_planchers_bas` → `enveloppe.sdep.planchers_bas`,
 *   `enveloppe.pont_thermique.k` → `.kpt`,
 *   `production.cecl_ac` → `production.celec_ac`) ;
 * - des agrégations jamais déclarées
 *   (`refroidissement.installation.cef` / `.cep` / `.eges`,
 *   `ecs.generateur.caux`, `enveloppe.as`).
 */
const ORPHELINES_CONNUES = [
	"ecs.generateur.caux",
	"enveloppe.as",
	"enveloppe.baie.aue",
	"enveloppe.baie.isolation_aue",
	"enveloppe.mur.aue",
	"enveloppe.mur.isolation",
	"enveloppe.mur.isolation_aue",
	"enveloppe.plancher_bas.aue",
	"enveloppe.plancher_bas.isolation_aue",
	"enveloppe.plancher_haut.aue",
	"enveloppe.plancher_haut.isolation",
	"enveloppe.plancher_haut.isolation_aue",
	"enveloppe.pont_thermique.k",
	"enveloppe.porte.aue",
	"enveloppe.porte.isolation_aue",
	"enveloppe.sdep_planchers_bas",
	"production.cecl_ac",
	"refroidissement.installation.cef",
	"refroidissement.installation.cep",
	"refroidissement.installation.eges",
].sort();

describe("doctrine/formules — intégrité référentielle", () => {
	const entrees = chargeDoctrine();
	const identifiants = new Set(entrees.map((e) => e.regle.id ?? e.cle));

	it("la doctrine est chargée", () => {
		expect(identifiants.size).toBeGreaterThan(300);
	});

	it("aucune dépendance pendante en dehors des orphelines connues", () => {
		const pendantes = new Set<string>();
		for (const { regle } of entrees)
			for (const dep of regle.dependances ?? [])
				if (!identifiants.has(dep)) pendantes.add(dep);
		expect([...pendantes].sort()).toEqual(ORPHELINES_CONNUES);
	});

	it("le champ `id` de chaque règle reprend sa clé YAML", () => {
		const incoherents = entrees
			.filter((e) => e.regle.id !== undefined && e.regle.id !== e.cle)
			.map((e) => `${e.fichier} : ${e.cle} → id ${e.regle.id}`);
		expect(incoherents).toEqual([]);
	});

	it("aucun identifiant n'est déclaré deux fois", () => {
		const vus = new Set<string>();
		const doublons: string[] = [];
		for (const e of entrees) {
			const id = e.regle.id ?? e.cle;
			if (vus.has(id)) doublons.push(`${id} (${e.fichier})`);
			vus.add(id);
		}
		expect(doublons).toEqual([]);
	});
});
