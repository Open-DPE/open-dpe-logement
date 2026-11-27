import { describe, expect, it } from "vitest";
import { Mois } from "@open-dpe-logement/schemas/common";
import type { Context } from "../../src/context.js";
import rules from "../../src/rules/chauffage/chauffage.systeme.dimensionnement.js";

/**
 * Base collective + appoint individuel (§9.8), sur une installation construite :
 * le corpus réel n'en contient pas. Le contexte est simulé : seules les règles
 * lues par les formules testées sont fournies.
 */

const MOIS = Object.values(Mois);
const parMois = (valeur: number) =>
	Object.fromEntries(MOIS.map((m) => [m, valeur])) as Record<Mois, number>;
const total = (valeur: number) => ({ ...parMois(valeur), total: valeur * 12 });

const systeme = (
	reference: string,
	collectif: boolean,
	generateur: Record<string, unknown> = {},
) => ({
	reference,
	reseau: { type_distribution: "hydraulique" },
	generateur: {
		reference: `generateur:${reference}`,
		type: "chaudiere",
		position: { generateur_collectif: collectif },
		signaletique: { pn: null },
		...generateur,
	},
});

const BASE = systeme("base", true);
const APPOINT = systeme("appoint", false);
const INSTALLATION = { reference: "installation", systemes: [BASE, APPOINT] };
const avecInstallation = (item: object) => ({
	...item,
	installation: INSTALLATION,
});

type Options = {
	combustion: boolean;
	pe?: number;
	dht?: number;
	part?: number;
};

/** Contexte simulé, `evalue` ne lit que les règles nécessaires. */
const contexte = ({ combustion, pe = 10, dht = 30, part }: Options): Context =>
	({
		applicable: (regle: string) =>
			regle === "generateur . combustion" ? combustion : true,
		evalue: (regle: string, scope?: unknown): unknown => {
			switch (regle) {
				case "chauffage . installation . systemes":
					return INSTALLATION.systemes.map(avecInstallation);
				case "chauffage . installation . mixte":
					return true;
				case "chauffage . installation . bch":
					return total(1000);
				case "chauffage . installation . part base":
					return parMois(part ?? 0.7);
				case "chauffage . installation . dht":
					return parMois(dht);
				case "chauffage . dh14":
					return total(100);
				case "chauffage . systeme . pe":
					return (scope as { reference: string }).reference === "base"
						? pe
						: 99;
				default:
					throw new Error(`Règle non simulée : ${regle}`);
			}
		},
	}) as unknown as Context;

const formule = <K extends keyof typeof rules>(regle: K) =>
	rules[regle].formule as (ctx: Context, scope: unknown) => any;

describe("§9.8 base collective + appoint individuel", () => {
	it("la base et l'appoint se partagent le besoin, sans autre réduction", () => {
		const ctx = contexte({ combustion: true, part: 0.7 });
		const bch = formule("chauffage . systeme . bch");
		const base = bch(ctx, avecInstallation(BASE));
		const appoint = bch(ctx, avecInstallation(APPOINT));
		expect(base.total).toBeCloseTo(0.7 * 12000);
		expect(appoint.total).toBeCloseTo(0.3 * 12000);
		expect(base.total + appoint.total).toBeCloseTo(12000);
	});

	it("part de la base : 1 − DHT / DH14 si sa puissance est définie", () => {
		const part = formule("chauffage . installation . part base")(
			contexte({ combustion: true, dht: 30 }),
			INSTALLATION,
		);
		expect(part[Mois.janvier]).toBeCloseTo(0.7);
	});

	it("part de la base : 50 % sans puissance définie (Moteur DPE 2024.6.1.0)", () => {
		const part = formule("chauffage . installation . part base")(
			contexte({ combustion: false }),
			INSTALLATION,
		);
		expect(Object.values(part)).toEqual(MOIS.map(() => 0.5));
	});

	it("température de dimensionnement : puissance émise de la base seule", () => {
		const t = formule("chauffage . installation . t")(
			contexte({ combustion: true, pe: 10 }),
			INSTALLATION,
		);
		// T = 14 − Pe × DH14 / Bch = 14 − 10 × 1200 / 12000, l'appoint (99 kW) est ignoré
		expect(t).toBeCloseTo(13);
	});
});
