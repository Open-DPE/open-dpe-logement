import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { totalise, createParMois } from "../../mecanisms/index.js";
import { type Totalise, type ParMois } from "../../types.js";
import type { Scope } from "./chauffage.systeme.js";

import {
	Role,
	isSystemeCentral,
} from "@open-dpe-logement/schemas/chauffage/systeme";
import type { Installation } from "@open-dpe-logement/schemas/chauffage/installation";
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
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const { generateur, installation } = scope;
		const bch = evalue("chauffage . installation . bch", installation);

		// Base collective + appoint individuel (§9.8) : la base couvre la part
		// `part base` du besoin, l'appoint le reste. Chaque part est répartie
		// entre les systèmes centraux de son côté (collectif ou individuel).
		if (
			isSystemeCentral(scope) &&
			evalue("chauffage . installation . mixte", installation)
		) {
			const part = evalue("chauffage . installation . part base", installation);
			const collectif = generateur.position.generateur_collectif;
			const n = installation.systemes.filter(
				(item) =>
					isSystemeCentral(item) &&
					item.generateur.position.generateur_collectif === collectif,
			).length;
			return totalise(
				createParMois(
					(m) => (bch[m] * (collectif ? part[m] : 1 - part[m])) / n,
				),
			);
		}

		// Autres cas
		const rdim = evalue("chauffage . systeme . rdim", scope);
		return totalise(createParMois((m) => bch[m] * rdim));
	},
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement du système",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/66" },
	],
	formule: ({ evalue }: Context, scope: Scope): number => {
		const { generateur, installation } = scope;
		// 1. On détermine les rôles de tous les systèmes de l'installation
		const roles = installation.systemes.map((item) =>
			evalue("chauffage . systeme . role", { ...item, installation }),
		);

		// 2. On récupère la configuration de l'installation
		const configuration = generateur.position.generateur_collectif
			? evalue(
					"chauffage . installation . configuration collective",
					installation,
				)
			: evalue(
					"chauffage . installation . configuration individuelle",
					installation,
				);

		// 3. On détermine le ratio de dimensionnement en fonction du rôle du système
		switch (evalue("chauffage . systeme . role", scope)) {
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
	formule: ({ evalue }: Context, scope: Scope): Role => {
		const { installation } = scope;
		switch (evalue("chauffage . installation . type", installation)) {
			case TypeChauffage.divise: {
				const hasSystemePrincipal = installation.systemes.some(
					(item) => false === isPoeleOuInsert(item.generateur),
				);
				return isPoeleOuInsert(scope.generateur) && hasSystemePrincipal
					? Role.appoint
					: Role.base;
			}
			case TypeChauffage.central: {
				if (isPoeleOuInsert(scope.generateur)) return Role.appoint;

				const configuration = scope.generateur.position.generateur_collectif
					? evalue(
							"chauffage . installation . configuration collective",
							installation,
						)
					: evalue(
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
	formule: ({ evalue }: Context, scope: Scope): number => {
		const rd = evalue("chauffage . systeme . rd", scope);
		const re = evalue("chauffage . systeme . re", scope);
		const rr = evalue("chauffage . systeme . rr", scope);
		const pn = evalue("generateur . pn", scope.generateur);
		return pn * rd * re * rr;
	},
});

/** Installation base collective + appoint individuel (§9.8). */
const mixte = (ctx: Context, scope: Installation): boolean =>
	ctx.evalue("chauffage . installation . mixte", scope);

/** Systèmes centraux collectifs de l'installation : la base (§9.8). */
const bases = ({ evalue }: Context, scope: Installation): Scope[] =>
	evalue("chauffage . installation . systemes", scope).filter(
		(item) =>
			isSystemeCentral(item) && item.generateur.position.generateur_collectif,
	);

/**
 * Puissance de la base connue : déclarée, ou forfaitaire pour un générateur à
 * combustion. Sinon (réseau urbain, PAC…), la base n'a pas de puissance
 * définie.
 */
const isPuissanceBaseDefinie = (ctx: Context, scope: Installation): boolean =>
	bases(ctx, scope).every(
		({ generateur }) =>
			ctx.applicable("generateur . combustion", generateur) ||
			("signaletique" in generateur && Boolean(generateur.signaletique.pn)),
	);

const part_base = defineRule({
	titre: "Part du besoin de chauffage assurée par la base collective",
	source: { texte: "3CL-DPE 2021", sections: ["§9.8"] },
	note: "Sans puissance de base définie, la base assure 50 % du besoin (« L'appoint est supposé être dimensionné pour assurer 50 % du besoin. »), comme le Moteur DPE 2024.6.1.0.",
	condition: mixte,
	formule: (ctx: Context, scope: Installation): ParMois<number> => {
		if (!isPuissanceBaseDefinie(ctx, scope)) return createParMois(() => 0.5);
		const dh14 = ctx.evalue("chauffage . dh14");
		const dht = ctx.evalue("chauffage . installation . dht", scope);
		return createParMois((m) => (dh14[m] ? 1 - dht[m] / dh14[m] : 1));
	},
});

const dht = defineRule({
	titre: "Degré heure base T",
	unite: "°C.h",
	source: { texte: "3CL-DPE 2021", sections: ["§9.8"] },
	condition: mixte,
	formule: (ctx: Context, scope: Installation): ParMois<number> => {
		const tbase = ctx.evalue("climat . tbase");
		const nref = ctx.evalue("chauffage . nref");
		const text = ctx.evalue("chauffage . text");
		const t = ctx.evalue("chauffage . installation . t", scope);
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
	titre: "Température de dimensionnement de la base collective",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§9.8"] },
	condition: mixte,
	formule: (ctx: Context, scope: Installation): number => {
		const bch = ctx.evalue("chauffage . installation . bch", scope).total;
		const dh14 = ctx.evalue("chauffage . dh14").total;
		// Puissance émise utile de la base : somme de ses systèmes collectifs
		const pe = bases(ctx, scope).reduce(
			(acc, item) => acc + ctx.evalue("chauffage . systeme . pe", item),
			0,
		);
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
	formule: ({ evalue }: Context, scope: Scope): number => {
		const gv = evalue("enveloppe . gv");
		const tbase = evalue("climat . tbase");
		const rp = scope.generateur.position.generateur_collectif
			? evalue("diagnostic . rp")
			: 1;
		const rdim =
			evalue("chauffage . installation . rdim", scope.installation) *
			evalue("chauffage . systeme . rdim", scope);

		return ((1.2 * gv * (1 / rp) * (19 - tbase)) / (1000 * 0.95 ** 3)) * rdim;
	},
});

export default {
	"chauffage . systeme . bch": bch,
	"chauffage . systeme . rdim": rdim,
	"chauffage . systeme . role": role,
	"chauffage . systeme . pe": pe,
	"chauffage . installation . part base": part_base,
	"chauffage . installation . dht": dht,
	"chauffage . installation . t": t,
	"chauffage . systeme . pch": pch,
};
