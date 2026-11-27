import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Totalise, ParMois } from "../../types.js";
import tables from "../../tables/index.js";
import type { Scope as ScopeSysteme } from "./ecs.systeme.js";

import {
	totalise,
	createParMois,
	mergeParMois,
} from "../../mecanisms/index.js";

import { Usage } from "@open-dpe-logement/schemas/common";
import {
	type GenerateurEcs,
	type PacGeothermique,
	type ChauffeEauThermodynamique,
	type ReseauUrbain,
	isGenerateurInconnu,
	isPacClassique,
	isPacHybride,
	isChaudiereElectrique,
	isChaudiereCombustion,
	isPoeleBouilleur,
	isChauffeEauGaz,
	isChauffeEauElectrique,
	isChauffeEauThermodynamique,
	isReseauUrbain,
	isPacGeothermique,
} from "@open-dpe-logement/schemas/generateur";

export type Scope<T extends GenerateurEcs = GenerateurEcs> = T;

const becs = defineRule({
	titre: "Besoins d'eau chaude sanitaire",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...evalue("ecs . generateur . systemes", scope).map((systeme) =>
					evalue("ecs . systeme . becs", systeme),
				),
			),
		),
});

const pecs = defineRule({
	titre: "Puissance d'eau chaude sanitaire",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2.4"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (
			!isReseauUrbain(scope) &&
			!isGenerateurInconnu(scope) &&
			scope.signaletique.pn
		)
			return scope.signaletique.pn;

		const vs = evalue("ecs . generateur . vs", scope);
		if (vs === 0) return 21;
		else if (vs <= 20) return 21 - 0.8 * vs;
		else if (vs <= 150) return 5 - 1.751 * ((vs - 20) / 65);
		else return (7.14 * vs + 428) / 1000;
	},
});

const cop = defineRule({
	titre: "Coefficient de performance",
	source: { texte: "3CL-DPE 2021", sections: ["§14.2"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<PacGeothermique | ChauffeEauThermodynamique> =>
		isPacGeothermique(scope) || isChauffeEauThermodynamique(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<PacGeothermique | ChauffeEauThermodynamique>,
	): number => {
		if (scope.signaletique.cop) return scope.signaletique.cop;
		return tables["generateur . cop"].get({
			zone_climatique: evalue("climat . zone climatique"),
			type_pac: scope.type,
			annee_installation: evalue("generateur . annee installation", scope),
		});
	},
});

const vs = defineRule({
	titre: "Volume de stockage",
	unite: "L",
	formule: ({ situation }: Context, scope: Scope): number => {
		switch (true) {
			case isGenerateurInconnu(scope):
				return scope.stockage?.volume ?? situation.batiment.logements * 50;
			default:
				return scope.stockage?.volume ?? 0;
		}
	},
});

const qgw = defineRule({
	titre: "Pertes de stockage",
	unite: "Wh/an",
	source: {
		texte: "3CL-DPE 2021",
		sections: ["§9.1.1", "§9.1.4.3", "§11.6", "§12.4.1"],
	},
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/65" },
	],
	formule: ({ evalue }: Context, scope: Scope): number => {
		const rp = scope.position.generateur_collectif
			? evalue("diagnostic . rp")
			: 1;
		const cr = evalue("ecs . generateur . cr", scope);
		const vs = evalue("ecs . generateur . vs", scope);
		switch (true) {
			case isChauffeEauElectrique(scope):
			case isChaudiereElectrique(scope):
				return 8592 * (45 / 24) * vs * cr * rp;
			default:
				return 67662 * vs ** 0.55 * rp;
		}
	},
});

const qgw_rec = defineRule({
	titre: "Pertes de stockage récupérables",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const nref = evalue("chauffage . nref");
		const qgw = evalue("ecs . generateur . qgw", scope);
		return scope.stockage?.position_volume_chauffe
			? totalise(createParMois((m) => 0.48 * nref[m] * (qgw / 8760)))
			: totalise(createParMois(() => 0));
	},
});

const cr = defineRule({
	titre: "Coefficient de perte du ballon de stockage",
	unite: "Wh/l.°C.jour",
	note: "Chaudière électrique modélisée comme un chauffe-eau électrique",
	source: { texte: "3CL-DPE 2021", sections: ["§11.6.2", "§12.4.1"] },
	formule: (ctx: Context, scope: Scope): number => {
		switch (true) {
			case null === scope.stockage:
				return 0;
			case isChauffeEauElectrique(scope):
				return tables["ecs . cr"].get({
					ballon_vertical: scope.stockage.ballon_vertical,
					label: scope.signaletique.label ?? false,
					volume: scope.stockage.volume,
				});
			case isChaudiereElectrique(scope): {
				return tables["ecs . cr"].get({
					ballon_vertical: true,
					label: false,
					volume: scope.stockage.volume,
				});
			}
			default:
				return 0;
		}
	},
});

const rg = defineRule({
	titre: "Rendement de génération",
	source: { texte: "3CL-DPE 2021", sections: ["§14", "§14.2"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		switch (true) {
			case isChaudiereElectrique(scope):
				return 0.97;
			case isChauffeEauElectrique(scope):
				return 1;
			case isChauffeEauGaz(scope): {
				if (evalue("ecs . generateur . vs", scope) > 0) return 1;
				const becs = evalue("ecs . generateur . becs", scope).total * 1000;
				const rpn = evalue("generateur . rpn", scope);
				const qp0 = evalue("generateur . qp0", scope) * 1000;
				const pveil = evalue("generateur . pveil", scope);
				return 1 / (1 / rpn + 1790 * (qp0 / becs) + 6970 * (pveil / becs));
			}
			default:
				return 1;
		}
	},
});

const rgs = defineRule({
	titre: "Rendement de génération et de stockage",
	source: { texte: "3CL-DPE 2021", sections: ["§14", "§14.2"] },
	formule: (
		{ evalue }: Context,
		scope: Exclude<Scope, ReseauUrbain>,
	): number => {
		switch (true) {
			case isChauffeEauThermodynamique(scope):
			case isPacClassique(scope):
			case isPacHybride(scope) &&
				!evalue("generateur . usages", scope).includes(Usage.chauffage):
				return evalue("ecs . generateur . cop", scope);

			case isChaudiereCombustion(scope):
			case isGenerateurInconnu(scope):
			case isPoeleBouilleur(scope):
			case isPacHybride(scope): {
				const becs = evalue("ecs . generateur . becs", scope).total * 1000;
				const qgw = evalue("ecs . generateur . qgw", scope);
				const rpn = evalue("generateur . rpn", scope);
				const qp0 = evalue("generateur . qp0", scope) * 1000;
				const pveil = evalue("generateur . pveil", scope);
				return (
					1 /
					(1 / rpn + (1790 * qp0 + qgw) / becs + 6970 * ((0.5 * pveil) / becs))
				);
			}

			case isChauffeEauGaz(scope): {
				const vs = evalue("ecs . generateur . vs", scope);
				if (vs === 0) return 1;
				const becs = evalue("ecs . generateur . becs", scope).total * 1000;
				const qgw = evalue("ecs . generateur . qgw", scope);
				const rpn = evalue("generateur . rpn", scope);
				const qp0 = evalue("generateur . qp0", scope) * 1000;
				const pveil = evalue("generateur . pveil", scope);
				return (
					1 / (1 / rpn + (8592 * qp0 + qgw) / becs + 6970 * (pveil / becs))
				);
			}

			default:
				return 1;
		}
	},
});

const systemes = defineRule({
	titre: "Liste des systèmes associés au générateur",
	prive: true,
	formule: ({ evalue, situation }: Context, scope: Scope): ScopeSysteme[] =>
		situation.ecs.installations.flatMap((installation) =>
			installation.systemes
				.filter((item) => item.generateur.reference === scope.reference)
				.map((systeme) => ({ ...systeme, installation })),
		),
});

export default {
	"ecs . generateur . becs": becs,
	"ecs . generateur . pecs": pecs,
	"ecs . generateur . cop": cop,
	"ecs . generateur . vs": vs,
	"ecs . generateur . qgw": qgw,
	"ecs . generateur . qgw rec": qgw_rec,
	"ecs . generateur . cr": cr,
	"ecs . generateur . rg": rg,
	"ecs . generateur . rgs": rgs,
	"ecs . generateur . systemes": systemes,
};
