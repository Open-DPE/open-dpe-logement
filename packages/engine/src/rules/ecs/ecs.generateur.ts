import * as s from "@open-dpe-logement/schemas";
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
import { NonApplicable } from "../../types.js";

export type Scope<T extends GenerateurEcs = GenerateurEcs> = T;

type GenerateurEcs = s.generateur.GenerateurEcs;

const generateur = defineRule({
	titre: "Données calculées du générateur d'eau chaude sanitaire",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		becs: Totalise<ParMois<number>>;
		pecs: number;
		vs: number;
		qgw: number;
		qgw_rec: Totalise<ParMois<number>>;
		cr: number;
		rg: number;
		rgs: number | NonApplicable;
	} => ({
		becs: get("ecs . generateur . becs", scope),
		pecs: get("ecs . generateur . pecs", scope),
		vs: get("ecs . generateur . vs", scope),
		qgw: get("ecs . generateur . qgw", scope),
		qgw_rec: get("ecs . generateur . qgw rec", scope),
		cr: get("ecs . generateur . cr", scope),
		rg: get("ecs . generateur . rg", scope),
		rgs: !s.generateur.isReseauUrbain(scope)
			? get("ecs . generateur . rgs", scope)
			: NonApplicable,
	}),
});

const becs = defineRule({
	titre: "Besoins d'eau chaude sanitaire",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...get("ecs . generateur . systemes", scope).map((systeme) =>
					get("ecs . systeme . becs", systeme),
				),
			),
		),
});

const pecs = defineRule({
	titre: "Puissance d'eau chaude sanitaire",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2.4"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (
			!s.generateur.isReseauUrbain(scope) &&
			!s.generateur.isGenerateurInconnu(scope) &&
			scope.signaletique.pn
		)
			return scope.signaletique.pn;

		const vs = get("ecs . generateur . vs", scope);
		if (vs === 0) return 21;
		else if (vs <= 20) return 21 - 0.8 * vs;
		else if (vs <= 150) return 5 - 1.751 * ((vs - 20) / 65);
		else return (7.14 * vs + 428) / 1000;
	},
});

const vs = defineRule({
	titre: "Volume de stockage",
	unite: "L",
	evaluate: ({ situation }: Context, scope: Scope): number => {
		switch (true) {
			case s.generateur.isGenerateurInconnu(scope):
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
	evaluate: ({ get }: Context, scope: Scope): number => {
		const rp = scope.position.generateur_collectif ? get("diagnostic . rp") : 1;
		const cr = get("ecs . generateur . cr", scope);
		const vs = get("ecs . generateur . vs", scope);
		switch (true) {
			case s.generateur.isChauffeEauThermodynamique(scope):
			case s.generateur.isPacClassique(scope):
			case s.generateur.isPacHybride(scope) &&
				!get("generateur . mixte", scope):
				return 0;
			case s.generateur.isChauffeEauElectrique(scope):
			case s.generateur.isChaudiereElectrique(scope):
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
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const nref = get("chauffage . nref");
		const qgw = get("ecs . generateur . qgw", scope);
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
	evaluate: (ctx: Context, scope: Scope): number => {
		switch (true) {
			case null === scope.stockage:
				return 0;
			case s.generateur.isChauffeEauElectrique(scope):
				return tables["ecs . cr"].get({
					ballon_vertical: scope.stockage.ballon_vertical,
					label: scope.signaletique.label ?? false,
					volume: scope.stockage.volume,
				});
			case s.generateur.isChaudiereElectrique(scope): {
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
	evaluate: ({ get }: Context, scope: Scope): number => {
		switch (true) {
			case s.generateur.isChaudiereElectrique(scope):
				return 0.97;
			case s.generateur.isChauffeEauElectrique(scope):
				return 1;
			case s.generateur.isChauffeEauGaz(scope): {
				if (get("ecs . generateur . vs", scope) > 0) return 1;
				const becs = get("ecs . generateur . becs", scope).total * 1000;
				const rpn = get("generateur . rpn", scope);
				const qp0 = get("generateur . qp0", scope) * 1000;
				const pveil = get("generateur . pveil", scope);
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
	evaluate: (
		{ get }: Context,
		scope: Exclude<Scope, s.generateur.ReseauUrbain>,
	): number => {
		switch (true) {
			case s.generateur.isChauffeEauThermodynamique(scope):
			case s.generateur.isPacClassique(scope):
			case s.generateur.isPacHybride(scope) &&
				!get("generateur . mixte", scope):
				return get("generateur . cop", scope);

			case s.generateur.isChaudiereCombustion(scope):
			case s.generateur.isGenerateurInconnu(scope):
			case s.generateur.isPoeleBouilleur(scope):
			case s.generateur.isPacHybride(scope): {
				const becs = get("ecs . generateur . becs", scope).total * 1000;
				const qgw = get("ecs . generateur . qgw", scope);
				const rpn = get("generateur . rpn", scope);
				const qp0 = get("generateur . qp0", scope) * 1000;
				const pveil = get("generateur . pveil", scope);
				return (
					1 /
					(1 / rpn + (1790 * qp0 + qgw) / becs + 6970 * ((0.5 * pveil) / becs))
				);
			}

			case s.generateur.isChauffeEauGaz(scope): {
				const vs = get("ecs . generateur . vs", scope);
				if (vs === 0) return 1;
				const becs = get("ecs . generateur . becs", scope).total * 1000;
				const qgw = get("ecs . generateur . qgw", scope);
				const rpn = get("generateur . rpn", scope);
				const qp0 = get("generateur . qp0", scope) * 1000;
				const pveil = get("generateur . pveil", scope);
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
	evaluate: ({ get, situation }: Context, scope: Scope): ScopeSysteme[] =>
		situation.ecs.installations.flatMap((installation) =>
			installation.systemes
				.filter((item) => item.generateur.reference === scope.reference)
				.map((systeme) => ({ ...systeme, installation })),
		),
});

export default {
	"ecs . generateur": generateur,
	"ecs . generateur . becs": becs,
	"ecs . generateur . pecs": pecs,
	"ecs . generateur . vs": vs,
	"ecs . generateur . qgw": qgw,
	"ecs . generateur . qgw rec": qgw_rec,
	"ecs . generateur . cr": cr,
	"ecs . generateur . rg": rg,
	"ecs . generateur . rgs": rgs,
	"ecs . generateur . systemes": systemes,
};
