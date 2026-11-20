import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { totalise, createParMois } from "../../mecanisms/index.js";
import { type Totalise, type ParMois } from "../../types.js";
import type { Scope } from "./chauffage.systeme.js";

import { Role } from "@open-dpe-logement/schemas/chauffage/systeme";
import { TypeChauffage } from "@open-dpe-logement/schemas/chauffage";
import {
	isChaudiere,
	isPacGeothermique,
	isPoeleOuInsert,
	isChaudiereBois,
} from "@open-dpe-logement/schemas/generateur";

const bch = defineRule({
	titre: "Besoins de chauffage proratisés",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/66" },
	],
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const { generateur, installation } = scope;
		const bch = get("chauffage . installation . bch", installation);
		const rdim = get("chauffage . systeme . rdim", scope);
		// Cas des installations mixtes
		if (get("chauffage . installation . mixte", installation)) {
			const dh14 = get("chauffage . dh14");
			const dht = get("chauffage . systeme . dht", scope);
			return generateur.position.generateur_collectif
				? totalise(
						createParMois((m) =>
							dh14[m] ? bch[m] * (1 - dht[m] / dh14[m]) * rdim : 0,
						),
					)
				: totalise(
						createParMois((m) =>
							dh14[m] ? bch[m] * (dht[m] / dh14[m]) * rdim : 0,
						),
					);
		}
		// Autres cas
		return totalise(createParMois((m) => bch[m] * rdim));
	},
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement du système",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/66" },
	],
	evaluate: ({ get }: Context, scope: Scope): number => {
		const { generateur, installation } = scope;
		// 1. On détermine les rôles de tous les systèmes de l'installation
		const roles = installation.systemes.map((item) =>
			get("chauffage . systeme . role", { ...item, installation }),
		);

		// 2. On récupère la configuration de l'installation
		const configuration = generateur.position.generateur_collectif
			? get("chauffage . installation . configuration collective", installation)
			: get(
					"chauffage . installation . configuration individuelle",
					installation,
				);

		// 3. On détermine le ratio de dimensionnement en fonction du rôle du système
		switch (get("chauffage . systeme . role", scope)) {
			case Role.appoint: {
				const n = roles.filter((item) => item === Role.appoint).length;
				return 0.25 * (1 / n);
			}
			case Role.releve: {
				const n = roles.filter((item) => item === Role.releve).length;
				const appoint = roles.some((item) => item === Role.appoint);
				if (configuration.pac_ou_chaudiere_releve_chaudiere_bois)
					return appoint ? (0.75 * 0.25) / n : 0.25 / n;
				if (configuration.chaudiere_releve_pac)
					return appoint ? (0.75 * 0.2) / n : 0.2 / n;
				return 0;
			}
			case Role.base: {
				const n = roles.filter((item) => item === Role.base).length;
				const appoint = roles.some((item) => item === Role.appoint);
				if (configuration.pac_ou_chaudiere_releve_chaudiere_bois)
					return appoint ? (0.75 * 0.75) / n : 0.75 / n;
				if (configuration.chaudiere_releve_pac)
					return appoint ? (0.75 * 0.8) / n : 0.8 / n;
				return appoint ? 0.75 / n : 1 / n;
			}
		}
	},
});

const role = defineRule({
	titre: "Rôle du système de chauffage",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/66" },
	],
	evaluate: ({ get }: Context, scope: Scope): Role => {
		const { installation } = scope;
		switch (get("chauffage . installation . type", installation)) {
			case TypeChauffage.divise:
				return Role.base;
			case TypeChauffage.central: {
				if (isPoeleOuInsert(scope.generateur)) return Role.appoint;

				const configuration = scope.generateur.position.generateur_collectif
					? get(
							"chauffage . installation . configuration collective",
							installation,
						)
					: get(
							"chauffage . installation . configuration individuelle",
							installation,
						);

				if (configuration.pac_ou_chaudiere_releve_chaudiere_bois) {
					return isPacGeothermique(scope.generateur) ||
						(isChaudiere(scope.generateur) &&
							!isChaudiereBois(scope.generateur))
						? Role.releve
						: Role.base;
				}
				if (configuration.chaudiere_releve_pac) {
					return isChaudiere(scope.generateur) ? Role.releve : Role.base;
				}
				// Par défaut, tous les systèmes sont en base
				return Role.base;
			}
		}
	},
});

const pe = defineRule({
	titre: "Puissance émise",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§9.8"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const rd = get("chauffage . systeme . rd", scope);
		const re = get("chauffage . systeme . re", scope);
		const rr = get("chauffage . systeme . rr", scope);
		const pn = get("generateur . pn", scope.generateur);
		return pn * rd * re * rr;
	},
});

const dht = defineRule({
	titre: "Degré heure base T",
	unite: "°C.h",
	source: { texte: "3CL-DPE 2021", sections: ["§9.8"] },
	evaluate: (ctx: Context, scope: Scope): ParMois<number> => {
		const tbase = ctx.get("climat . tbase");
		const nref = ctx.get("chauffage . nref");
		const text = ctx.get("chauffage . text");
		const t = ctx.get("chauffage . systeme . t", scope);
		return createParMois((m) => {
			if (!text[m]) return 0;
			if (t === tbase) return 0;
			if (text[m] === tbase) return 0;
			const x = 0.5 * ((t - tbase) / (text[m] - tbase));
			let dht = nref[m] * (text[m] - tbase) * x ** 5;
			dht *= 14 - 28 * x + 20 * x ** 2 - 5 * x ** 3;
			return dht;
		});
	},
});

const t = defineRule({
	titre: "Température de dimensionnement du système de chauffage collectif",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§9.8"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const bch = get("chauffage . installation . bch", scope.installation).total;
		const dh14 = get("chauffage . dh14").total;
		const pe = get("chauffage . systeme . pe", scope);
		return bch ? 14 - (pe * dh14) / bch : 0;
	},
});

const pch = defineRule({
	titre: "Puissance de chauffage proratisée",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2.4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/66" },
	],
	evaluate: ({ get }: Context, scope: Scope): number => {
		const gv = get("enveloppe . gv");
		const tbase = get("climat . tbase");
		const rp = scope.generateur.position.generateur_collectif
			? get("diagnostic . rp")
			: 1;
		const rdim =
			get("chauffage . installation . rdim", scope.installation) *
			get("chauffage . systeme . rdim", scope);

		return ((1.2 * gv * (1 / rp) * (19 - tbase)) / (1000 * 0.95 ** 3)) * rdim;
	},
});

export default {
	"chauffage . systeme . bch": bch,
	"chauffage . systeme . rdim": rdim,
	"chauffage . systeme . role": role,
	"chauffage . systeme . pe": pe,
	"chauffage . systeme . dht": dht,
	"chauffage . systeme . t": t,
	"chauffage . systeme . pch": pch,
};
