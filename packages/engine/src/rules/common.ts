import { common, production } from "@open-dpe-logement/schemas";
import { type Context } from "../core.js";
import { valeurForfaitaire } from "../mecanisms/index.js";

export * from "@open-dpe-logement/schemas";

export const NonApplicable = "non-applicable";
export type NonApplicable = typeof NonApplicable;
export type Value<T> = T | NonApplicable;

export const Mois = {
	janvier: "01",
	fevrier: "02",
	mars: "03",
	avril: "04",
	mai: "05",
	juin: "06",
	juillet: "07",
	aout: "08",
	septembre: "09",
	octobre: "10",
	novembre: "11",
	decembre: "12",
} as const;

export type Mois = (typeof Mois)[keyof typeof Mois];

export const Scenario = {
	conventionnel: "conventionnel",
	depensier: "depensier",
} as const;

export type Scenario = (typeof Scenario)[keyof typeof Scenario];

export type ParMois<T> = { [K in Mois]: T };

export function _consommation(
	context: Context,
	props: {
		usage: common.Usage;
		usage_enr: production.Usage;
		energie: Exclude<
			common.Energie,
			typeof common.Energie.enum.electricite_renouvelable
		>;
		reseau?: string | null;
		cef: number;
	},
): common.Consommation {
	const { usage, usage_enr, energie, reseau, cef } = props;
	const celec = context.get("production . celec . j")[usage_enr];
	const celec_ac = context.get("production . celec ac . j")[usage_enr];
	const cef_enr =
		energie === common.Energie.enum.electricite && celec
			? celec_ac * (cef / celec)
			: 0;

	return {
		usage,
		energie,
		cef,
		cef_enr,
		cep: (cef - cef_enr) * _fcep(energie),
		eges: (cef - cef_enr) * _feges(context, { energie, usage, reseau }),
	};
}

export function _fcep(props: common.Energie): number {
	switch (props) {
		case common.Energie.enum.electricite_renouvelable:
			return 0;
		case common.Energie.enum.electricite:
			return 1.9;
		default:
			return 1;
	}
}

export function _feges(
	context: Context,
	props: {
		energie: common.Energie;
		usage: common.Usage;
		reseau: string | null | undefined;
	},
): number {
	switch (props.energie) {
		case common.Energie.enum.electricite_renouvelable:
			return 0;
		case common.Energie.enum.electricite: {
			switch (props.usage) {
				case common.Usage.enum.chauffage:
					return 0.079;
				case common.Usage.enum.ecs:
					return 0.065;
				case common.Usage.enum.eclairage:
					return 0.069;
				case common.Usage.enum.refroidissement:
				case common.Usage.enum.auxiliaires:
					return 0.064;
			}
		}
		case common.Energie.enum.gaz_naturel:
			return 0.227;
		case common.Energie.enum.gpl:
			return 0.272;
		case common.Energie.enum.fioul:
			return 0.324;
		case common.Energie.enum.charbon:
			return 0.385;
		case common.Energie.enum.bois_buche:
		case common.Energie.enum.bois_granule:
			return 0.03;
		case common.Energie.enum.bois_plaquette:
			return 0.024;
		case common.Energie.enum.reseau_chaleur: {
			if (props.reseau) {
				try {
					return valeurForfaitaire<"reseau", "feges">({
						ctx: context,
						table: "reseau",
						valeur: "feges",
						criteres: { identifiant: props.reseau },
					});
				} catch {
					return 0.385;
				}
			} else {
				return 0.385;
			}
		}
		case common.Energie.enum.reseau_froid: {
			if (props.reseau) {
				try {
					return valeurForfaitaire<"reseau", "feges">({
						ctx: context,
						table: "reseau",
						valeur: "feges",
						criteres: { identifiant: props.reseau },
					});
				} catch {
					return 0.12;
				}
			} else {
				return 0.12;
			}
		}
	}
}

export function _kpcs(props: common.Energie): number {
	switch (props) {
		case common.Energie.enum.gaz_naturel:
			return 1.11;
		case common.Energie.enum.gpl:
			return 1.09;
		case common.Energie.enum.fioul:
			return 1.07;
		case common.Energie.enum.charbon:
			return 1.04;
		case common.Energie.enum.bois_buche:
		case common.Energie.enum.bois_plaquette:
		case common.Energie.enum.bois_granule:
			return 1.08;
		default:
			return 1;
	}
}

export function _est_bois(props: common.Energie): boolean {
	switch (props) {
		case common.Energie.enum.bois_buche:
		case common.Energie.enum.bois_plaquette:
		case common.Energie.enum.bois_granule:
			return true;
		default:
			return false;
	}
}
