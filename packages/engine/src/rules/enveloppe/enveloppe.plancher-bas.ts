import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { interpolation } from "../../mecanisms/index.js";
import tables from "../../tables/index.js";
import { Mitoyennete } from "@open-dpe-logement/schemas/enveloppe/paroi";
import {
	type PlancherBas,
	TypePlancherBas,
} from "@open-dpe-logement/schemas/enveloppe/plancher-bas";

export type Scope = PlancherBas;

const dp = defineRule({
	titre: "Déperditions thermiques du plancher bas",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const u = evalue("enveloppe . plancher bas . u", scope);
		const b = evalue("enveloppe . paroi . b", scope);
		const sdep = scope.position.surface;
		return Math.max(0, sdep * b * u);
	},
});

const sdep = defineRule({
	titre: "Surface déperditive",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("enveloppe . plancher bas . dp", scope) > 0
			? scope.position.surface
			: 0,
});

const u = defineRule({
	titre: "Coefficient de transmission thermique du plancher bas",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		isMitoyenneteUe(scope)
			? evalue("enveloppe . plancher bas . ue", scope)
			: evalue("enveloppe . plancher bas . upb", scope),
});

const utab = defineRule({
	titre: "Coefficient de transmission thermique tabulé",
	unite: "W/(m²·K)",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		let annee_construction_isolation = evalue(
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
			zone_climatique: evalue("climat . zone climatique"),
			effet_joule: evalue("chauffage . effet joule"),
			annee_construction_isolation,
		});
	},
});

const upb = defineRule({
	titre: "Coefficient de transmission thermique intermédiaire du plancher bas",
	unite: "W/(m²·K)",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (scope.u) return scope.u;

		const u0 = evalue("enveloppe . plancher bas . u0", scope);
		const { isolation } = scope;
		if (false === isolation.etat) return u0;
		if (isolation.etat && isolation.resistance_thermique)
			return 1 / (1 / u0 + isolation.resistance_thermique);
		if (isolation.etat && isolation.epaisseur)
			return 1 / (1 / u0 + isolation.epaisseur / 1000 / 0.042);

		return Math.min(u0, evalue("enveloppe . plancher bas . utab", scope));
	},
});

/** Plancher bas sur terre-plein, vide sanitaire ou sous-sol non chauffé : U = Ue (§3.2.2). */
const isMitoyenneteUe = ({ position }: Scope): boolean =>
	position.mitoyennete === Mitoyennete.terre_plein ||
	position.mitoyennete === Mitoyennete.vide_sanitaire ||
	position.mitoyennete === Mitoyennete.sous_sol_non_chauffe;

const ue = defineRule({
	titre: "Coefficient de transmission thermique du plancher sur terre plein",
	unite: "W/(m²·K)",
	prive: true,
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		switch (scope.position.mitoyennete) {
			case Mitoyennete.terre_plein:
			case Mitoyennete.vide_sanitaire:
			case Mitoyennete.sous_sol_non_chauffe: {
				const surface_ue = scope.position.surface_ue;
				const perimetre_ue = scope.position.perimetre_ue;
				return Math.max(
					0,
					interpolation({
						x: Math.max(1, Math.round((2 * surface_ue) / perimetre_ue)),
						y: evalue("enveloppe . plancher bas . upb", scope),
						points: tables["enveloppe . ue"]
							.get({
								mitoyennete: scope.position.mitoyennete,
								annee_construction: evalue(
									"enveloppe . plancher bas . annee construction",
									scope,
								),
							})
							.map((item) => ({ x: item["2sp"], y: item.upb, q: item.ue })),
					}),
				);
			}

			default:
				throw new Error(
					`[Règle] Ue non défini pour un plancher ${scope.position.mitoyennete}`,
				);
		}
	},
});

const u0 = defineRule({
	titre: "Coefficient de transmission thermique du plancher bas non isolé",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.2.2"] },
	formule: (ctx: Context, { u0, type }: Scope): number => {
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
	formule: ({ situation }: Context, { annee_construction }: Scope): number =>
		annee_construction ?? situation.batiment.annee_construction,
});

export default {
	"enveloppe . plancher bas . dp": dp,
	"enveloppe . plancher bas . sdep": sdep,
	"enveloppe . plancher bas . u": u,
	"enveloppe . plancher bas . utab": utab,
	"enveloppe . plancher bas . u0": u0,
	"enveloppe . plancher bas . ue": ue,
	"enveloppe . plancher bas . upb": upb,
	"enveloppe . plancher bas . annee construction": annee_construction,
};
