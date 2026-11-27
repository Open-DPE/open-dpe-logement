import { describe, expect, it } from "vitest";
import tables from "../../src/tables/index.js";

const sollicitations = tables["climat . sollicitations"];

const ZONES = ["H1a", "H1b", "H1c", "H2a", "H2b", "H2c", "H2d", "H3"] as const;
const ALTITUDES = [200, 600, 1000];
const CAS = [
	{ inertie: "legere", materiaux_anciens: false },
	{ inertie: "lourde", materiaux_anciens: true },
] as const;

describe("climat . sollicitations", () => {
	// Mois chauffé en entier (Nref19 = Nref21) : DH21 − DH19 = (21 − 19) × Nref
	it.each(
		ALTITUDES.flatMap((altitude) => CAS.map((cas) => ({ altitude, ...cas }))),
	)(
		"DH19 de décembre cohérent avec DH21 ($altitude m, matériaux anciens : $materiaux_anciens)",
		(q) => {
			for (const zone_climatique of ZONES) {
				const decembre = sollicitations.get({ ...q, zone_climatique })["12"];
				if (decembre.nref19 !== decembre.nref21) continue;
				expect(decembre.dh21 - decembre.dh19, zone_climatique).toBeCloseTo(
					2 * decembre.nref19,
					0,
				);
			}
		},
	);

	it("corrige le DH19 de décembre en H2d (erreur de la méthode)", () => {
		const dh19 = (altitude: number) =>
			sollicitations.get({
				zone_climatique: "H2d",
				altitude,
				inertie: "legere",
				materiaux_anciens: false,
			})["12"].dh19;
		expect([dh19(200), dh19(600), dh19(1000)]).toEqual([9533, 11021, 12509]);
	});
});
