import { describe, expect, it } from "vitest";

import { Enveloppe, EnveloppePerformance } from "../../src/enveloppe/types.js";

import {
	findBaie,
	findBaiesLocalNonChauffe,
	findLocalNonChauffe,
	findMur,
	findMursLocalNonChauffe,
	findParoisLocalNonChauffe,
	findPlancherBas,
	findPlanchersBasLocalNonChauffe,
	findPlancherHaut,
	findPlanchersHautsLocalNonChauffe,
	findPorte,
	findPortesLocalNonChauffe,
} from "../../src/enveloppe/helpers.js";

import { EntityNotFoundError } from "../../src/errors.js";

import {
	BAIE_BRIQUE_VERRE,
	BAIE_FENETRE,
	BAIE_ID,
	BAIE_LNC,
} from "./baie.fixtures.js";
import {
	ENVELOPPE,
	ENVELOPPE_PERFORMANCE,
	withPerformance,
} from "./enveloppe.fixtures.js";
import {
	ESPACE_TAMPON_SOLARISE,
	ESPACE_TAMPON_SOLARISE_ID,
	LOCAL_NON_CHAUFFE,
	LOCAL_NON_CHAUFFE_ID,
} from "./local-non-chauffe.fixtures.js";
import { MUR, MUR_LNC } from "./mur.fixtures.js";
import {
	PLANCHER_BAS,
	PLANCHER_BAS_ID,
	PLANCHER_BAS_LNC,
} from "./plancher-bas.fixtures.js";
import {
	PLANCHER_HAUT,
	PLANCHER_HAUT_ID,
	PLANCHER_HAUT_LNC,
} from "./plancher-haut.fixtures.js";
import { PORTE, PORTE_ID, PORTE_LNC } from "./porte.fixtures.js";
import { expectCustomIssue } from "./utils.js";

/** Identifiant valide ne correspondant à aucune entité de l'enveloppe. */
const INCONNU_ID = "00000000-0000-4000-8000-00000000ffff";

type CollectionParoi =
	"murs" | "planchers_bas" | "planchers_hauts" | "baies" | "portes";

/** Dérive ENVELOPPE en modifiant la position de la paroi `key[index]`. */
function patchPosition(
	key: CollectionParoi,
	index: number,
	patch: Record<string, unknown>,
): Enveloppe {
	const items = ENVELOPPE[key] as { position: object }[];
	return {
		...ENVELOPPE,
		[key]: items.map((item, i) =>
			i === index
				? { ...item, position: { ...item.position, ...patch } }
				: item,
		),
	} as Enveloppe;
}

/** Dérive ENVELOPPE en modifiant la liaison du pont thermique `index`. */
function patchLiaison(
	index: number,
	patch: Record<string, unknown>,
): Enveloppe {
	return {
		...ENVELOPPE,
		ponts_thermiques: ENVELOPPE.ponts_thermiques.map((item, i) =>
			i === index ? { ...item, liaison: { ...item.liaison, ...patch } } : item,
		),
	} as Enveloppe;
}

/** Index des éléments de ENVELOPPE utilisés par les règles. */
const IDX = {
	murLnc: ENVELOPPE.murs.indexOf(MUR_LNC),
	plancherBasLnc: ENVELOPPE.planchers_bas.indexOf(PLANCHER_BAS_LNC),
	plancherHautLnc: ENVELOPPE.planchers_hauts.indexOf(PLANCHER_HAUT_LNC),
	porte: ENVELOPPE.portes.indexOf(PORTE),
	porteLnc: ENVELOPPE.portes.indexOf(PORTE_LNC),
	baie: ENVELOPPE.baies.indexOf(BAIE_FENETRE),
	baieLnc: ENVELOPPE.baies.indexOf(BAIE_LNC),
	ptPlancherBas: ENVELOPPE.ponts_thermiques.findIndex(
		(pt) => pt.liaison.type === "plancher_bas_mur",
	),
	ptBaie: ENVELOPPE.ponts_thermiques.findIndex(
		(pt) => pt.liaison.type === "baie_mur",
	),
};

describe("Fixtures valides", () => {
	it("ENVELOPPE valide Enveloppe", () => {
		expect(Enveloppe.safeParse(ENVELOPPE).success).toBe(true);
	});
	it("ENVELOPPE_PERFORMANCE valide EnveloppePerformance", () => {
		expect(EnveloppePerformance.safeParse(ENVELOPPE_PERFORMANCE).success).toBe(
			true,
		);
	});
});

describe("Règles métier", () => {
	describe("position.local_non_chauffe_id référence un local existant", () => {
		const cases: [CollectionParoi, number][] = [
			["murs", IDX.murLnc],
			["planchers_bas", IDX.plancherBasLnc],
			["planchers_hauts", IDX.plancherHautLnc],
			["baies", IDX.baieLnc],
			["portes", IDX.porteLnc],
		];
		it.each(cases)("rejette %s[%i] sur un local inconnu", (key, index) => {
			const value = patchPosition(key, index, {
				local_non_chauffe_id: INCONNU_ID,
			});
			expectCustomIssue(Enveloppe.safeParse(value), [
				key,
				index,
				"position",
				"local_non_chauffe_id",
			]);
		});
		it("s'applique aussi à EnveloppePerformance", () => {
			const value = withPerformance(
				patchPosition("murs", IDX.murLnc, { local_non_chauffe_id: INCONNU_ID }),
			);
			expectCustomIssue(EnveloppePerformance.safeParse(value), [
				"murs",
				IDX.murLnc,
				"position",
				"local_non_chauffe_id",
			]);
		});
	});

	describe("baie.position.paroi_id référence une paroi existante", () => {
		it("accepte une baie sur un plancher bas", () => {
			const value = patchPosition("baies", IDX.baie, {
				paroi_id: PLANCHER_BAS_ID,
			});
			expect(Enveloppe.safeParse(value).success).toBe(true);
		});
		it("rejette une baie sur une paroi inconnue", () => {
			const value = patchPosition("baies", IDX.baie, { paroi_id: INCONNU_ID });
			expectCustomIssue(Enveloppe.safeParse(value), [
				"baies",
				IDX.baie,
				"position",
				"paroi_id",
			]);
		});
		it("rejette une baie sur une porte", () => {
			const value = patchPosition("baies", IDX.baie, { paroi_id: PORTE_ID });
			expectCustomIssue(Enveloppe.safeParse(value), [
				"baies",
				IDX.baie,
				"position",
				"paroi_id",
			]);
		});
	});

	describe("baie.position.baie_id référence une autre baie existante", () => {
		const path = ["baies", IDX.baie, "position", "baie_id"];
		it("accepte une baie référençant une autre baie", () => {
			const value = patchPosition("baies", IDX.baie, {
				baie_id: BAIE_BRIQUE_VERRE.id,
			});
			expect(Enveloppe.safeParse(value).success).toBe(true);
		});
		it("rejette une baie se référençant elle-même", () => {
			const value = patchPosition("baies", IDX.baie, { baie_id: BAIE_ID });
			expectCustomIssue(Enveloppe.safeParse(value), path);
		});
		it("rejette une baie référençant une baie inconnue", () => {
			const value = patchPosition("baies", IDX.baie, { baie_id: INCONNU_ID });
			expectCustomIssue(Enveloppe.safeParse(value), path);
		});
	});

	describe("pont_thermique.liaison référence des entités existantes", () => {
		it("rejette un mur_id inconnu", () => {
			const value = patchLiaison(0, { mur_id: INCONNU_ID });
			expectCustomIssue(Enveloppe.safeParse(value), [
				"ponts_thermiques",
				0,
				"liaison",
				"mur_id",
			]);
		});
		it("rejette un plancher_id inconnu", () => {
			const value = patchLiaison(IDX.ptPlancherBas, {
				plancher_id: INCONNU_ID,
			});
			expectCustomIssue(Enveloppe.safeParse(value), [
				"ponts_thermiques",
				IDX.ptPlancherBas,
				"liaison",
				"plancher_id",
			]);
		});
		it("rejette un ouverture_id inconnu", () => {
			const value = patchLiaison(IDX.ptBaie, { ouverture_id: INCONNU_ID });
			expectCustomIssue(Enveloppe.safeParse(value), [
				"ponts_thermiques",
				IDX.ptBaie,
				"liaison",
				"ouverture_id",
			]);
		});
	});

	describe("Incohérences connues (src/ non corrigé)", () => {
		// BUG : le chemin de l'issue devrait être relatif au schéma Enveloppe
		// (Zod ajoute lui-même "enveloppe" lorsque le schéma est imbriqué).
		it("le chemin d'issue est relatif à l'enveloppe", () => {
			const value = patchPosition("murs", IDX.murLnc, {
				local_non_chauffe_id: INCONNU_ID,
			});
			expectCustomIssue(Enveloppe.safeParse(value), [
				"murs",
				IDX.murLnc,
				"position",
				"local_non_chauffe_id",
			]);
		});

		// Incohérence : plancher_id est cherché indifféremment dans les planchers
		// bas et hauts, quel que soit le type de liaison.
		it("rejette une liaison plancher_bas_mur vers un plancher haut", () => {
			const value = patchLiaison(IDX.ptPlancherBas, {
				plancher_id: PLANCHER_HAUT_ID,
			});
			expectCustomIssue(Enveloppe.safeParse(value), [
				"ponts_thermiques",
				IDX.ptPlancherBas,
				"liaison",
				"plancher_id",
			]);
		});

		// Incohérence : ouverture_id est cherché indifféremment dans les baies et
		// les portes, quel que soit le type de liaison.
		it("rejette une liaison baie_mur vers une porte", () => {
			const value = patchLiaison(IDX.ptBaie, { ouverture_id: PORTE_ID });
			expectCustomIssue(Enveloppe.safeParse(value), [
				"ponts_thermiques",
				IDX.ptBaie,
				"liaison",
				"ouverture_id",
			]);
		});

		// Incohérence : porte.position.paroi_id n'est pas vérifié, contrairement
		// à baie.position.paroi_id.
		it("rejette une porte sur une paroi inconnue", () => {
			const value = patchPosition("portes", IDX.porte, {
				paroi_id: INCONNU_ID,
			});
			expectCustomIssue(Enveloppe.safeParse(value), [
				"portes",
				IDX.porte,
				"position",
				"paroi_id",
			]);
		});
	});
});

describe("Helpers", () => {
	describe("find* : entité unique", () => {
		const cases = [
			["findLocalNonChauffe", findLocalNonChauffe, LOCAL_NON_CHAUFFE],
			["findMur", findMur, MUR],
			["findPlancherBas", findPlancherBas, PLANCHER_BAS],
			["findPlancherHaut", findPlancherHaut, PLANCHER_HAUT],
			["findBaie", findBaie, BAIE_FENETRE],
			["findPorte", findPorte, PORTE],
		] as const;

		it.each(cases)("%s retourne l'entité trouvée", (_, find, expected) => {
			expect(find(expected.id, ENVELOPPE)).toBe(expected);
		});
		it.each(cases)("%s lève EntityNotFoundError", (_, find) => {
			expect(() => find(INCONNU_ID, ENVELOPPE)).toThrow(EntityNotFoundError);
		});
		it("findLocalNonChauffe distingue les locaux", () => {
			expect(findLocalNonChauffe(ESPACE_TAMPON_SOLARISE_ID, ENVELOPPE)).toBe(
				ESPACE_TAMPON_SOLARISE,
			);
		});
	});

	describe("find*LocalNonChauffe : parois d'un local", () => {
		it("findParoisLocalNonChauffe", () => {
			expect(
				findParoisLocalNonChauffe(LOCAL_NON_CHAUFFE_ID, ENVELOPPE),
			).toEqual([
				MUR_LNC,
				PLANCHER_HAUT_LNC,
				PLANCHER_BAS_LNC,
				BAIE_LNC,
				PORTE_LNC,
			]);
			expect(findParoisLocalNonChauffe(INCONNU_ID, ENVELOPPE)).toEqual([]);
		});
		it("findMursLocalNonChauffe", () => {
			expect(findMursLocalNonChauffe(LOCAL_NON_CHAUFFE_ID, ENVELOPPE)).toEqual([
				MUR_LNC,
			]);
			expect(findMursLocalNonChauffe(INCONNU_ID, ENVELOPPE)).toEqual([]);
		});
		it("findPlanchersBasLocalNonChauffe", () => {
			expect(
				findPlanchersBasLocalNonChauffe(LOCAL_NON_CHAUFFE_ID, ENVELOPPE),
			).toEqual([PLANCHER_BAS_LNC]);
			expect(findPlanchersBasLocalNonChauffe(INCONNU_ID, ENVELOPPE)).toEqual(
				[],
			);
		});
		it("findPlanchersHautsLocalNonChauffe", () => {
			expect(
				findPlanchersHautsLocalNonChauffe(LOCAL_NON_CHAUFFE_ID, ENVELOPPE),
			).toEqual([PLANCHER_HAUT_LNC]);
			expect(findPlanchersHautsLocalNonChauffe(INCONNU_ID, ENVELOPPE)).toEqual(
				[],
			);
		});
		it("findBaiesLocalNonChauffe", () => {
			expect(findBaiesLocalNonChauffe(LOCAL_NON_CHAUFFE_ID, ENVELOPPE)).toEqual(
				[BAIE_LNC],
			);
			expect(findBaiesLocalNonChauffe(INCONNU_ID, ENVELOPPE)).toEqual([]);
		});
		it("findPortesLocalNonChauffe", () => {
			expect(
				findPortesLocalNonChauffe(LOCAL_NON_CHAUFFE_ID, ENVELOPPE),
			).toEqual([PORTE_LNC]);
			expect(findPortesLocalNonChauffe(INCONNU_ID, ENVELOPPE)).toEqual([]);
		});
	});
});
