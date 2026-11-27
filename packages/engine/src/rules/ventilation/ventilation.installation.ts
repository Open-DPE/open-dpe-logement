import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { mergePerformances } from "../../mecanisms/index.js";
import type { Consommation, Performance } from "../../types.js";

import {
	Energie,
	Usage,
	UsageElectricite,
} from "@open-dpe-logement/schemas/common";

import {
	type Installation,
	type InstallationMecanique,
	type PuitsClimatique,
	type VMCDoubleFlux,
	TypeVentilation,
	isVentilationMecanique,
} from "@open-dpe-logement/schemas/ventilation/installation";

export type Scope<T extends Installation = Installation> = T;

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("ventilation . installation . consommations", scope).map((c) =>
				evalue("cef", c),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("ventilation . installation . consommations", scope).map((c) =>
				evalue("cep", c),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("ventilation . installation . consommations", scope).map((c) =>
				evalue("eges", c),
			),
		),
});

const consommations = defineRule({
	titre: "Liste des consommations",
	export: false,
	formule: ({ evalue }: Context, scope: Scope): Consommation[] => [
		{
			usage: Usage.auxiliaires,
			usage_enr: UsageElectricite.auxiliaires_ventilation,
			energie: Energie.electricite,
			cef: evalue("ventilation . installation . caux", scope),
		},
	],
});

const caux = defineRule({
	titre: "Consommation de l'auxiliaire de ventilation",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§5"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (!isVentilationMecanique(scope)) return 0;
		const pvent_moy = evalue("ventilation . installation . pvent moy", scope);
		return 8760 * (pvent_moy / 1000);
	},
});

const pvent_moy = defineRule({
	titre: "Puissance moyenne de l'auxiliaire de ventilation",
	unite: "W",
	source: { texte: "3CL-DPE 2021", sections: ["§5", "§17.2.1.2"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/53" },
	],
	formule: (
		{ evalue }: Context,
		scope: Scope<InstallationMecanique>,
	): number => {
		const { type, installation_collective } = scope;
		if (installation_collective) {
			const rdim = evalue("ventilation . installation . rdim", scope);
			const sh = evalue("diagnostic . sh");
			const rut = evalue("ventilation . installation . rut", scope);
			const pvent = evalue("ventilation . installation . pvent", scope);
			const qvarep_conv = evalue(
				"ventilation . installation . qvarep conv",
				scope,
			);
			return pvent * qvarep_conv * (sh * rdim) * rut;
		}
		const annee_installation = evalue(
			"ventilation . installation . annee installation",
			scope,
		);
		switch (type) {
			case TypeVentilation.vmc_simple_flux_autoreglable:
			case TypeVentilation.vmc_basse_pression_autoreglable:
			case TypeVentilation.ventilation_mecanique_insufflation:
				return annee_installation <= 2012 ? 65 : 35;
			case TypeVentilation.vmc_simple_flux_hygroreglable_a:
			case TypeVentilation.vmc_simple_flux_hygroreglable_gaz:
			case TypeVentilation.vmc_simple_flux_hygroreglable_b:
			case TypeVentilation.vmc_basse_pression_hygroreglable_a:
			case TypeVentilation.vmc_basse_pression_hygroreglable_b:
				return annee_installation <= 2012 ? 50 : 15;
			case TypeVentilation.vmc_double_flux:
			case TypeVentilation.puits_climatique:
				return annee_installation <= 2012 ? 80 : 35;
			case TypeVentilation.ventilation_hybride:
			case TypeVentilation.ventilation_hybride_entrees_air_hygroreglables: {
				const rut = evalue("ventilation . installation . rut", scope);
				return 65 * rut;
			}
			case TypeVentilation.ventilation_mecanique_conduit:
				return 0;
		}
	},
});

const pvent = defineRule({
	titre: "Puissance de l'auxiliaire de ventilation",
	unite: "W",
	source: { texte: "3CL-DPE 2021", sections: ["§5"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/53" },
	],
	formule: (
		{ evalue }: Context,
		scope: Scope<InstallationMecanique>,
	): number => {
		const annee_installation = evalue(
			"ventilation . installation . annee installation",
			scope,
		);

		switch (scope.type) {
			case TypeVentilation.vmc_simple_flux_autoreglable:
			case TypeVentilation.vmc_simple_flux_hygroreglable_a:
			case TypeVentilation.vmc_simple_flux_hygroreglable_gaz:
			case TypeVentilation.vmc_simple_flux_hygroreglable_b:
			case TypeVentilation.vmc_basse_pression_autoreglable:
			case TypeVentilation.vmc_basse_pression_hygroreglable_a:
			case TypeVentilation.vmc_basse_pression_hygroreglable_b:
			case TypeVentilation.ventilation_mecanique_insufflation:
				return annee_installation <= 2012 ? 0.46 : 0.25;
			case TypeVentilation.vmc_double_flux:
			case TypeVentilation.puits_climatique:
				return annee_installation <= 2012 ? 1.1 : 0.6;
			case TypeVentilation.ventilation_hybride:
			case TypeVentilation.ventilation_hybride_entrees_air_hygroreglables:
				return 0.46;
			case TypeVentilation.ventilation_mecanique_conduit:
				return 0;
		}
	},
});

const rut = defineRule({
	titre: "Ratio du temps d'utilisation du mode mécanique",
	source: { texte: "3CL-DPE 2021", sections: ["§5"] },
	formule: (ctx: Context, scope: Scope<InstallationMecanique>): number => {
		switch (scope.type) {
			case TypeVentilation.ventilation_hybride:
			case TypeVentilation.ventilation_hybride_entrees_air_hygroreglables:
				return scope.installation_collective ? 0.167 : 0.083;
			default:
				return 1;
		}
	},
});

const smea_conv = defineRule({
	titre: "Somme des modules d'entrée d'air sous 20 Pa",
	unite: "m³/(h.m²)",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: (ctx: Context, scope: Scope): number => {
		switch (scope.type) {
			case TypeVentilation.vmc_simple_flux_hygroreglable_b:
			case TypeVentilation.vmc_basse_pression_hygroreglable_b:
				return 1.5;
			case TypeVentilation.vmc_simple_flux_autoreglable:
			case TypeVentilation.ventilation_mecanique_insufflation:
			case TypeVentilation.vmc_simple_flux_hygroreglable_a:
			case TypeVentilation.vmc_simple_flux_hygroreglable_gaz:
			case TypeVentilation.vmc_basse_pression_autoreglable:
			case TypeVentilation.vmc_basse_pression_hygroreglable_a:
			case TypeVentilation.ventilation_hybride_entrees_air_hygroreglables:
				return 2;
			case TypeVentilation.ventilation_hybride:
			case TypeVentilation.ventilation_naturelle_conduit_entrees_air_hygroreglables:
				return 3;
			case TypeVentilation.ventilation_mecanique_conduit:
			case TypeVentilation.ventilation_entrees_air_hautes_basses:
			case TypeVentilation.ventilation_naturelle_conduit:
				return 4;
			default:
				return 0;
		}
	},
});

const qvarep_conv = defineRule({
	titre: "Débit volumique conventionnel à reprendre",
	unite: "m³/(h.m²)",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		switch (scope.type) {
			case TypeVentilation.ventilation_ouverture_fenetres:
				return 1.2;
			case TypeVentilation.ventilation_entrees_air_hautes_basses:
			case TypeVentilation.ventilation_naturelle_conduit:
			case TypeVentilation.ventilation_naturelle_conduit_entrees_air_hygroreglables:
				return 2.23;
		}

		const annee_installation = evalue(
			"ventilation . installation . annee installation",
			scope,
		);

		switch (scope.type) {
			case TypeVentilation.vmc_simple_flux_autoreglable:
			case TypeVentilation.ventilation_mecanique_insufflation:
				if (annee_installation < 1982) return 1.97;
				else if (annee_installation <= 2000) return 1.65;
				else if (annee_installation <= 2012) return 1.5;
				else return 1.32;
			case TypeVentilation.vmc_simple_flux_hygroreglable_a:
				if (annee_installation <= 2000) return 1.5;
				else if (annee_installation <= 2012) return 1.44;
				else return 1.16;
			case TypeVentilation.vmc_simple_flux_hygroreglable_gaz:
				if (annee_installation <= 2000) return 1.59;
				else if (annee_installation <= 2012) return 1.53;
				else return 1.22;
			case TypeVentilation.vmc_simple_flux_hygroreglable_b:
				if (annee_installation <= 2000) return 1.36;
				else if (annee_installation <= 2012) return 1.24;
				else return 1.09;
			case TypeVentilation.vmc_basse_pression_autoreglable:
				return 1.97;
			case TypeVentilation.vmc_basse_pression_hygroreglable_a:
				return 1.3;
			case TypeVentilation.vmc_basse_pression_hygroreglable_b:
				return 1.24;
			case TypeVentilation.vmc_double_flux:
				if (!evalue("ventilation . installation . echangeur thermique", scope))
					return annee_installation <= 2012 ? 1.65 : 1.32;
				else if (scope.installation_collective)
					return annee_installation <= 2012 ? 0.75 : 0.46;
				else return annee_installation <= 2012 ? 0.6 : 0.26;
			case TypeVentilation.ventilation_hybride:
			case TypeVentilation.ventilation_hybride_entrees_air_hygroreglables:
				if (annee_installation <= 2000) return 1.52;
				else if (annee_installation <= 2012) return 1.33;
				else return 1.17;
			case TypeVentilation.ventilation_mecanique_conduit:
				return annee_installation <= 2012 ? 2.24 : 1.97;
			case TypeVentilation.puits_climatique:
				return evalue("ventilation . installation . echangeur thermique", scope)
					? annee_installation <= 2012
						? 0.36
						: 0.16
					: annee_installation <= 2012
						? 0.99
						: 0.79;
		}
	},
});

const qvasouf_conv = defineRule({
	titre: "Débit volumique conventionnel à souffler",
	unite: "m³/(h.m²)",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		switch (scope.type) {
			case TypeVentilation.ventilation_ouverture_fenetres:
			case TypeVentilation.vmc_double_flux:
			case TypeVentilation.puits_climatique:
				return evalue("ventilation . installation . qvarep conv", scope);
			default:
				return 0;
		}
	},
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue }: Context, { surface }: Scope): number =>
		surface / evalue("ventilation . surface"),
});

const annee_installation = defineRule({
	titre: "Année d'installation",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	formule: (
		{ situation }: Context,
		scope: Scope<InstallationMecanique>,
	): number =>
		scope.annee_installation ?? situation.batiment.annee_construction,
});

const echangeur_thermique = defineRule({
	titre: "Présence d'un échangeur thermique",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	formule: (
		ctx: Context,
		scope: Scope<PuitsClimatique | VMCDoubleFlux>,
	): boolean => scope.echangeur_thermique ?? false,
});

export default {
	"ventilation . installation . cef": cef,
	"ventilation . installation . cep": cep,
	"ventilation . installation . eges": eges,
	"ventilation . installation . consommations": consommations,
	"ventilation . installation . caux": caux,
	"ventilation . installation . rut": rut,
	"ventilation . installation . pvent": pvent,
	"ventilation . installation . pvent moy": pvent_moy,
	"ventilation . installation . smea conv": smea_conv,
	"ventilation . installation . qvarep conv": qvarep_conv,
	"ventilation . installation . qvasouf conv": qvasouf_conv,
	"ventilation . installation . rdim": rdim,
	"ventilation . installation . annee installation": annee_installation,
	"ventilation . installation . echangeur thermique": echangeur_thermique,
};
