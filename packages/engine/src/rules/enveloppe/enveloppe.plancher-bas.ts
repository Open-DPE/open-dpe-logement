import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { NonApplicable, isApplicable } from "../../types.js";
import { interpolation } from "../../mecanisms/index.js";
import tables from "../../tables/index.js";
import { Mitoyennete } from "@open-dpe-logement/schemas/enveloppe/paroi";
import {
	type PlancherBas,
	TypePlancherBas,
} from "@open-dpe-logement/schemas/enveloppe/plancher-bas";

export type Scope = PlancherBas;

const plancher_bas = defineRule({
	titre: "Données calculées du plancher bas",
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
		dp: get("enveloppe . plancher bas . dp", scope),
		u: get("enveloppe . plancher bas . u", scope),
		u0: get("enveloppe . plancher bas . u0", scope),
		b: get("enveloppe . paroi . b", scope),
		aiu: get("enveloppe . paroi . aiu", scope),
		isolation: get("enveloppe . paroi . isolation", scope),
	}),
});

const dp = defineRule({
	titre: "Déperditions thermiques du plancher bas",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const u = get("enveloppe . plancher bas . u", scope);
		const b = get("enveloppe . paroi . b", scope);
		const sdep = scope.position.surface;
		return sdep * b * u;
	},
});

const u = defineRule({
	titre: "Coefficient de transmission thermique du plancher bas",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const ue = get("enveloppe . plancher bas . ue", scope);
		const upb = get("enveloppe . plancher bas . upb", scope);
		return isApplicable(ue) ? ue : upb;
	},
});

const utab = defineRule({
	titre: "Coefficient de transmission thermique tabulé",
	unite: "W/(m²·K)",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		let annee_construction_isolation = get(
			"enveloppe . plancher bas . annee construction",
			scope,
		);

		if (scope.isolation.etat) {
			if (scope.isolation.annee_installation)
				annee_construction_isolation = scope.isolation.annee_installation;
			else if (annee_construction_isolation <= 1974)
				annee_construction_isolation = 1976;
		}

		return tables["enveloppe . upb"].get({
			zone_climatique: get("climat . zone climatique"),
			effet_joule: get("chauffage . effet joule"),
			annee_construction_isolation,
		});
	},
});

const upb = defineRule({
	titre: "Coefficient de transmission thermique intermédiaire du plancher bas",
	unite: "W/(m²·K)",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (scope.u) return scope.u;

		const u0 = get("enveloppe . plancher bas . u0", scope);
		const { isolation } = scope;
		if (false === isolation.etat) return u0;
		if (isolation.etat && isolation.resistance_thermique)
			return 1 / (1 / u0 + isolation.resistance_thermique);
		if (isolation.etat && isolation.epaisseur)
			return 1 / (1 / u0 + isolation.epaisseur / 1000 / 0.042);

		return Math.min(u0, get("enveloppe . plancher bas . utab", scope));
	},
});

const ue = defineRule({
	titre: "Coefficient de transmission thermique du plancher sur terre plein",
	unite: "W/(m²·K)",
	prive: true,
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	evaluate: ({ get }: Context, scope: Scope): number | NonApplicable => {
		switch (scope.position.mitoyennete) {
			case Mitoyennete.terre_plein:
			case Mitoyennete.vide_sanitaire:
			case Mitoyennete.sous_sol_non_chauffe: {
				const surface_ue = scope.position.surface_ue;
				const perimetre_ue = scope.position.perimetre_ue;
				return interpolation({
					x: Math.round((2 * surface_ue) / perimetre_ue),
					y: get("enveloppe . plancher bas . upb", scope),
					points: tables["enveloppe . ue"]
						.get({
							mitoyennete: scope.position.mitoyennete,
							annee_construction: get(
								"enveloppe . plancher bas . annee construction",
								scope,
							),
						})
						.map((item) => ({ x: item["2sp"], y: item.upb, q: item.ue })),
				});
			}

			default:
				return NonApplicable;
		}
	},
});

const u0 = defineRule({
	titre: "Coefficient de transmission thermique du plancher bas non isolé",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	evaluate: (ctx: Context, { u0, type }: Scope): number => {
		if (u0) return u0;
		switch (type) {
			case TypePlancherBas.plancher_avec_ou_sans_remplissage:
			case TypePlancherBas.plancher_entre_solives_metalliques:
				return 1.45;
			case TypePlancherBas.plancher_entre_solives_bois:
			case TypePlancherBas.bardeaux_et_remplissage:
				return 1.1;
			case TypePlancherBas.plancher_bois_sur_solives_metalliques:
			case TypePlancherBas.plancher_bois_sur_solives_bois:
				return 1.6;
			case TypePlancherBas.voutains_sur_solives_metalliques:
				return 1.75;
			case TypePlancherBas.voutains_briques_ou_moellons:
				return 0.8;
			case TypePlancherBas.plancher_entrevous_isolant:
				return 0.45;
			default:
				return 2;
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
	"enveloppe . plancher bas": plancher_bas,
	"enveloppe . plancher bas . dp": dp,
	"enveloppe . plancher bas . u": u,
	"enveloppe . plancher bas . utab": utab,
	"enveloppe . plancher bas . u0": u0,
	"enveloppe . plancher bas . ue": ue,
	"enveloppe . plancher bas . upb": upb,
	"enveloppe . plancher bas . annee construction": annee_construction,
};
