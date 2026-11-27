import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";
import { createPerformances } from "../../mecanisms/index.js";
import type { ParEnergie, Performance } from "../../types.js";

import {
	Energie,
	Usage,
	UsageElectricite,
} from "@open-dpe-logement/schemas/common";

const kpcs = defineRule({
	titre: "Facteur de conversion PCI/PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.4"] },
	formule: (ctx: Context): ParEnergie<number> => ({
		[Energie.electricite]: 1,
		[Energie.electricite_renouvelable]: 1,
		[Energie.gaz_naturel]: 1.11,
		[Energie.gpl]: 1.09,
		[Energie.fioul]: 1.07,
		[Energie.bois_buche]: 1.08,
		[Energie.bois_plaquette]: 1.08,
		[Energie.bois_granule]: 1.08,
		[Energie.charbon]: 1.04,
		[Energie.reseau_urbain]: 1,
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	prive: true,
	formule: (
		{ evalue }: Context,
		params: {
			energie: Energie;
			usage: Usage;
			usage_enr: UsageElectricite;
			cef: number;
		},
	): Performance => {
		const { cef } = params;
		const celec = evalue("production . celec")[params.usage_enr];
		const celec_ac = evalue("production . celec ac")[params.usage_enr];
		const cef_enr =
			params.energie === Energie.electricite && celec
				? celec_ac * (cef / celec)
				: 0;

		return createPerformances(({ usage, energie }) => {
			if (usage !== params.usage) return 0;
			switch (energie) {
				case Energie.electricite_renouvelable:
					return cef_enr;
				default:
					return energie === params.energie ? cef - cef_enr : 0;
			}
		});
	},
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	prive: true,
	source: { texte: "Arrêté du 15 septembre 2006", sections: ["Annexe 3"] },
	formule: (
		{ evalue }: Context,
		scope: {
			energie: Energie;
			usage: Usage;
			usage_enr: UsageElectricite;
			cef: number;
		},
	): Performance => {
		const cef = evalue("cef", scope);
		return createPerformances(({ usage, energie }) => {
			const value = cef[usage][energie];
			if (0 === value) return 0;
			switch (energie) {
				case Energie.electricite_renouvelable:
					return 0;
				case Energie.electricite:
					return value * 1.9;
				default:
					return value;
			}
		});
	},
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	prive: true,
	source: { texte: "Arrêté du 15 septembre 2006", sections: ["Annexe 4"] },
	formule: (
		{ evalue }: Context,
		scope: {
			energie: Energie;
			usage: Usage;
			usage_enr: UsageElectricite;
			cef: number;
			identifiant_reseau?: string | null;
		},
	): Performance => {
		const cef = evalue("cef", scope);
		return createPerformances(({ usage, energie }): number => {
			const value = cef[usage][energie];
			if (0 === value) return 0;
			switch (energie) {
				case Energie.electricite_renouvelable:
					return 0;
				case Energie.electricite: {
					switch (usage) {
						case Usage.chauffage:
							return 0.079 * value;
						case Usage.ecs:
							return 0.065 * value;
						case Usage.eclairage:
							return 0.069 * value;
						case Usage.refroidissement:
						case Usage.auxiliaires:
							return 0.064 * value;
					}
				}
				case Energie.gaz_naturel:
					return 0.227 * value;
				case Energie.gpl:
					return 0.272 * value;
				case Energie.fioul:
					return 0.324 * value;
				case Energie.charbon:
					return 0.385 * value;
				case Energie.bois_buche:
				case Energie.bois_granule:
					return 0.03 * value;
				case Energie.bois_plaquette:
					return 0.024 * value;
				case Energie.reseau_urbain: {
					if (scope.identifiant_reseau) {
						const reseau = tables["generateur . reseau"].get({
							identifiant: scope.identifiant_reseau,
						});
						if (reseau) return value * reseau.fges;
					}
					switch (usage) {
						case Usage.refroidissement:
							return value * 0.12;
						default:
							return value * 0.385;
					}
				}
			}
		});
	},
});

export default {
	kpcs,
	cef,
	cep,
	eges,
};
