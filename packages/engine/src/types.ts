import type {
	Energie,
	Mois,
	Usage,
	UsageElectricite,
} from "@open-dpe-logement/schemas/common";

import { TauxCharge } from "@open-dpe-logement/schemas/chauffage";
import { TypeParoi } from "@open-dpe-logement/schemas/enveloppe/paroi";

export type NonNullableAll<T extends Record<string, any>> = {
	[k in keyof T]: NonNullable<T[k]>;
};

export const NonApplicable = "non-applicable";
export type NonApplicable = typeof NonApplicable;
export type Value<T> = T | NonApplicable;

export const isApplicable = <T>(value: T | NonApplicable): value is T =>
	value !== NonApplicable;

export type Totalise<T> = T & { total: number };
export type ParMois<T> = { [K in Mois]: T };
export type ParEnergie<T> = { [K in Energie]: T };
export type ParUsage<T> = { [K in Usage]: T };
export type ParUsageElectricite<T> = { [k in UsageElectricite]: T };
export type ParParoi<T> = { [K in TypeParoi]: T };
export type ParTauxCharge<T> = { [K in TauxCharge]: T };
export type Performance = Totalise<{
	[K in Usage]: Totalise<ParEnergie<number>>;
}>;

/**
 * @deprecated Use Totalise instead.
 */
export type Total<T> = T & { total: number };

/**
 * @deprecated Use Performance instead.
 */
export type ParUsageEtEnergie<T> = { [K in Usage]: ParEnergie<T> };

export type Consommation = {
	usage: Usage;
	usage_enr: UsageElectricite;
	energie: Energie;
	identifiant_reseau?: string | null;
	cef: number;
};

export type Sollicitations = {
	tefs: number;
	e: number;
	efr26: number;
	efr28: number;
	text: number | null;
	textmoy26: number | null;
	textmoy28: number | null;
	nref19: number;
	nref21: number;
	nref26: number;
	nref28: number;
	dh14: number;
	dh19: number;
	dh21: number;
	dh26: number;
	dh28: number;
};
