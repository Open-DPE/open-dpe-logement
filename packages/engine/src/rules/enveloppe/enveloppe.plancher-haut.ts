import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";
import {
	type PlancherHaut,
	TypePlancherHaut,
} from "@open-dpe-logement/schemas/enveloppe/plancher-haut";

export type Scope = PlancherHaut;

const plancher_haut = defineRule({
	titre: "Données calculées du plancher haut",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		dp: number;
		u: number;
		u0: number;
		b: number;
		aiu: number;
		isolation: boolean;
	} => ({
		dp: get("enveloppe . plancher haut . dp", scope),
		u: get("enveloppe . plancher haut . u", scope),
		u0: get("enveloppe . plancher haut . u0", scope),
		b: get("enveloppe . paroi . b", scope),
		aiu: get("enveloppe . paroi . aiu", scope),
		isolation: get("enveloppe . paroi . isolation", scope),
	}),
});

const dp = defineRule({
	titre: "Déperditions thermiques du plancher haut",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const u = get("enveloppe . plancher haut . u", scope);
		const b = get("enveloppe . paroi . b", scope);
		const sdep = scope.position.surface;
		return sdep * b * u;
	},
});

const u = defineRule({
	titre: "Coefficient de transmission thermique du plancher haut",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (scope.u) return scope.u;

		const u0 = get("enveloppe . plancher haut . u0", scope);
		const { isolation } = scope;
		if (false === isolation.etat) return u0;
		if (isolation.etat && isolation.resistance_thermique)
			return 1 / (1 / u0 + isolation.resistance_thermique);
		if (isolation.etat && isolation.epaisseur)
			return 1 / (1 / u0 + isolation.epaisseur / 1000 / 0.04);

		return Math.min(u0, get("enveloppe . plancher haut . utab", scope));
	},
});

const utab = defineRule({
	titre: "Coefficient de transmission thermique tabulé",
	unite: "W/(m²·K)",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.3"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/60" },
	],
	evaluate: ({ get }: Context, scope: Scope): number => {
		let annee_construction_isolation = get(
			"enveloppe . plancher haut . annee construction",
			scope,
		);

		if (scope.isolation.etat) {
			if (scope.isolation.annee_installation)
				annee_construction_isolation = scope.isolation.annee_installation;
			else if (annee_construction_isolation <= 1974)
				annee_construction_isolation = 1976;
		}

		return tables["enveloppe . uph"].get({
			zone_climatique: get("climat . zone climatique"),
			effet_joule: get("chauffage . effet joule"),
			configuration: scope.configuration,
			local_non_chauffe: scope.position.local_non_chauffe?.type ?? null,
			annee_construction_isolation,
		});
	},
});

const u0 = defineRule({
	titre: "Coefficient de transmission thermique du plancher haut non isolé",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.3"] },
	evaluate: (ctx: Context, { u0, type }: Scope): number => {
		if (u0) return u0;
		switch (type) {
			case TypePlancherHaut.plafond_avec_ou_sans_remplissage:
			case TypePlancherHaut.plafond_entre_solives_metalliques:
				return 1.45;
			case TypePlancherHaut.plafond_entre_solives_bois:
			case TypePlancherHaut.bardeaux_et_remplissage:
				return 1.2;
			case TypePlancherHaut.plafond_bois_sur_solives_bois:
				return 2;
			case TypePlancherHaut.plafond_bois_sous_solives_bois:
				return 2.3;
			case TypePlancherHaut.toiture_chaume:
				return 0.24;
			default:
				return 2.5;
		}
	},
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
	"enveloppe . plancher haut": plancher_haut,
	"enveloppe . plancher haut . dp": dp,
	"enveloppe . plancher haut . u": u,
	"enveloppe . plancher haut . utab": utab,
	"enveloppe . plancher haut . u0": u0,
	"enveloppe . plancher haut . annee construction": annee_construction,
};
