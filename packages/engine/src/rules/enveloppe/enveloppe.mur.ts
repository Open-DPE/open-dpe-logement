import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { interpolation } from "../../mecanisms/index.js";
import tables from "../../tables/index.js";
import { type Mur } from "@open-dpe-logement/schemas/enveloppe/mur";

export type Scope = Mur;

const mur = defineRule({
	titre: "Données calculées du mur",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		dp: number;
		u: number;
		u0: number;
		r_enduit_isolant: number;
		r_doublage: number;
		b: number;
		aiu: number;
		isolation: boolean;
	} => ({
		dp: get("enveloppe . mur . dp", scope),
		u: get("enveloppe . mur . u", scope),
		u0: get("enveloppe . mur . u0", scope),
		r_enduit_isolant: get(
			"enveloppe . mur . u0 . resistance enduit isolant",
			scope,
		),
		r_doublage: get("enveloppe . mur . u0 . resistance doublage", scope),
		b: get("enveloppe . paroi . b", scope),
		aiu: get("enveloppe . paroi . aiu", scope),
		isolation: get("enveloppe . paroi . isolation", scope),
	}),
});

const dp = defineRule({
	titre: "Déperditions thermiques du mur",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const u = get("enveloppe . mur . u", scope);
		const b = get("enveloppe . paroi . b", scope);
		const sdep = scope.position.surface;
		return sdep * b * u;
	},
});

const u = defineRule({
	titre: "Coefficient de transmission thermique du mur",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.1"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (scope.u) return scope.u;

		const u0 = get("enveloppe . mur . u0", scope);
		const { isolation } = scope;
		if (false === isolation.etat) return u0;
		if (isolation.etat && isolation.resistance_thermique)
			return 1 / (1 / u0 + isolation.resistance_thermique);
		if (isolation.etat && isolation.epaisseur)
			return 1 / (1 / u0 + isolation.epaisseur / 1000 / 0.04);

		return Math.min(u0, get("enveloppe . mur . utab", scope));
	},
});

const utab = defineRule({
	titre: "Coefficient de transmission thermique tabulé",
	unite: "W/(m²·K)",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.1"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		let annee_construction_isolation = get(
			"enveloppe . mur . annee construction",
			scope,
		);

		if (scope.isolation.etat) {
			if (scope.isolation.annee_installation)
				annee_construction_isolation = scope.isolation.annee_installation;
			else if (annee_construction_isolation <= 1974)
				annee_construction_isolation = 1976;
		}

		return tables["enveloppe . umur"].get({
			zone_climatique: get("climat . zone climatique"),
			effet_joule: get("chauffage . effet joule"),
			annee_construction_isolation,
		});
	},
});

const u0 = defineRule({
	titre: "Coefficient de transmission thermique du mur sans isolation",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.1"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (scope.u0) return scope.u0;

		const r_composants = get("enveloppe . mur . u0 . composants", scope).reduce(
			(acc, val) => acc + 1 / val,
			0,
		);
		const r_enduit_isolant = get(
			"enveloppe . mur . u0 . resistance enduit isolant",
			scope,
		);
		const r_doublage = get("enveloppe . mur . u0 . resistance doublage", scope);

		// Sans composant connu : type de mur inconnu, U = 2.5
		const u0_composants = r_composants ? 1 / r_composants : 2.5;
		const u0 = 1 / (1 / u0_composants + r_enduit_isolant + r_doublage);
		return Math.min(u0, 2.5);
	},
});

const u0_composants = defineRule({
	titre: "Coefficient de transmission thermique des composants",
	unite: "W/(m²·K)",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/41" },
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/47" },
	],
	evaluate: ({ get }: Context, scope: Scope): number[] =>
		scope.composants.map((composant) => {
			if (composant.u0) return composant.u0;
			switch (composant.materiau) {
				case s.enveloppe.mur.Materiau.cloison_platre:
					return 3.33;
				case s.enveloppe.mur.Materiau.autres:
					return 2.5;
				default: {
					const match = tables["enveloppe . umur0"].get({
						epaisseur: composant.epaisseur,
						materiau: composant.materiau,
						annee_construction: get(
							"enveloppe . mur . annee construction",
							scope,
						),
					});
					return Array.isArray(match)
						? interpolation({
								x: composant.epaisseur,
								points: match.map(({ epaisseur, umur0 }) => ({
									x: epaisseur,
									y: umur0,
								})),
							})
						: match;
				}
			}
		}),
});

const r_enduit_isolant = defineRule({
	titre: "Résistance thermique additionnelle de l'enduit isolant",
	unite: "m².K/W",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.1"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const materiau_ancien = get("enveloppe . mur . materiau ancien", scope);
		const { enduit_isolant } = scope;
		return materiau_ancien && enduit_isolant ? 0.7 : 0;
	},
});

const r_doublage = defineRule({
	titre: "Résistance thermique additionnelle du doublage",
	unite: "m².K/W",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.1"] },
	evaluate: (ctx: Context, { doublage }: Scope): number => {
		switch (doublage) {
			case s.enveloppe.mur.Doublage.indetermine:
			case s.enveloppe.mur.Doublage.lame_air_inferieur_15mm:
				return 0.1;
			case s.enveloppe.mur.Doublage.lame_air_superieur_15mm:
			case s.enveloppe.mur.Doublage.materiaux_connu:
				return 0.21;
			default:
				return 0;
		}
	},
});

const materiau_ancien = defineRule({
	titre: "Mur composé de matériaux anciens",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.1"] },
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/47" },
	],
	evaluate: (ctx: Context, { composants }: Scope): boolean =>
		composants.some((item) => item.materiau_ancien),
});

const annee_construction = defineRule({
	titre: "Année de construction",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2"] },
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/57" },
	],
	evaluate: ({ situation }: Context, { annee_construction }: Scope): number =>
		annee_construction ?? situation.batiment.annee_construction,
});

export default {
	"enveloppe . mur": mur,
	"enveloppe . mur . dp": dp,
	"enveloppe . mur . u": u,
	"enveloppe . mur . utab": utab,
	"enveloppe . mur . u0": u0,
	"enveloppe . mur . u0 . composants": u0_composants,
	"enveloppe . mur . u0 . resistance enduit isolant": r_enduit_isolant,
	"enveloppe . mur . u0 . resistance doublage": r_doublage,
	"enveloppe . mur . materiau ancien": materiau_ancien,
	"enveloppe . mur . annee construction": annee_construction,
};
