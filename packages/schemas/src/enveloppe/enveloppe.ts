import * as z from "zod";
import { type Context, checkUniqueReferences } from "../parser.js";
import type { Override, EnumValues } from "../utils.js";

import { type Niveau, NiveauDto } from "./enveloppe.niveau.js";

import {
	type LocalNonChauffe,
	LocalNonChauffeDto,
	parseLocalNonChauffe,
} from "./enveloppe.local-non-chauffe.js";

import { type Baie, BaieDto, parseBaie } from "./enveloppe.baie.js";
import { type Porte, PorteDto, parsePorte } from "./enveloppe.porte.js";
import { type Mur, MurDto, parseMur } from "./enveloppe.mur.js";

import {
	type PlancherBas,
	PlancherBasDto,
	parsePlancherBas,
} from "./enveloppe.plancher-bas.js";

import {
	type PlancherHaut,
	PlancherHautDto,
	parsePlancherHaut,
} from "./enveloppe.plancher-haut.js";

import {
	type PontThermique,
	PontThermiqueDto,
	parsePontThermique,
} from "./enveloppe.pont-thermique.js";

export const ConfortEte = {
	bon: "bon",
	moyen: "moyen",
	insuffisant: "insuffisant",
} as const;

export type ConfortEte = EnumValues<typeof ConfortEte>;

export const Inertie = {
	tres_lourde: "tres_lourde",
	lourde: "lourde",
	moyenne: "moyenne",
	legere: "legere",
} as const;

export type Inertie = EnumValues<typeof Inertie>;

export const EnveloppeDto = z.object({
	brasseurs_air: z.boolean().meta({ title: "Présence de brasseurs d'air" }),
	exposition_multiple: z
		.boolean()
		.meta({ title: "Exposition au vent de plusieurs façades" }),
	q4pa_conv: z.number().positive().nullable().meta({
		title: "Perméabilité sous 4Pa connue et justifiée",
		unit: "m³/(h.m²)",
	}),
	niveaux: z.array(NiveauDto).min(1).meta({ title: "Niveaux" }),
	locaux_non_chauffes: z
		.array(LocalNonChauffeDto)
		.meta({ title: "Locaux non chauffés" }),
	murs: z.array(MurDto).meta({ title: "Murs" }),
	planchers_bas: z.array(PlancherBasDto).meta({ title: "Planchers bas" }),
	planchers_hauts: z.array(PlancherHautDto).meta({ title: "Planchers hauts" }),
	baies: z.array(BaieDto).meta({ title: "Baies" }),
	portes: z.array(PorteDto).meta({ title: "Portes" }),
	ponts_thermiques: z
		.array(PontThermiqueDto)
		.meta({ title: "Ponts thermiques" }),
});

export type EnveloppeDto = z.infer<typeof EnveloppeDto>;

export type Enveloppe = Override<
	EnveloppeDto,
	{
		locaux_non_chauffes: LocalNonChauffe[];
		niveaux: Niveau[];
		murs: Mur[];
		planchers_bas: PlancherBas[];
		planchers_hauts: PlancherHaut[];
		baies: Baie[];
		portes: Porte[];
		ponts_thermiques: PontThermique[];
	}
>;

/**
 * @assert références des niveaux uniques
 * @assert références des locaux non chauffés uniques
 * @assert références des murs uniques
 * @assert références des planchers bas uniques
 * @assert références des planchers hauts uniques
 * @assert références des baies uniques
 * @assert références des portes uniques
 * @assert références des ponts thermiques uniques
 */
export const parseEnveloppe = (val: EnveloppeDto, ctx: Context): Enveloppe => {
	(
		[
			"niveaux",
			"locaux_non_chauffes",
			"murs",
			"planchers_bas",
			"planchers_hauts",
			"baies",
			"portes",
			"ponts_thermiques",
		] as const
	).forEach((nom) =>
		checkUniqueReferences(val[nom], {
			...ctx,
			path: [...ctx.path, nom],
		}),
	);

	const enveloppe = {
		locaux_non_chauffes: val.locaux_non_chauffes.map((item, index) =>
			parseLocalNonChauffe(item, {
				...ctx,
				path: [...ctx.path, "locaux_non_chauffes", index],
			}),
		),
		murs: val.murs.map((item, index) =>
			parseMur(item, { ...ctx, path: [...ctx.path, "murs", index] }),
		),
		planchers_bas: val.planchers_bas.map((item, index) =>
			parsePlancherBas(item, {
				...ctx,
				path: [...ctx.path, "planchers_bas", index],
			}),
		),
		planchers_hauts: val.planchers_hauts.map((item, index) =>
			parsePlancherHaut(item, {
				...ctx,
				path: [...ctx.path, "planchers_hauts", index],
			}),
		),
		baies: val.baies.map((item, index) =>
			parseBaie(item, { ...ctx, path: [...ctx.path, "baies", index] }),
		),
		portes: val.portes.map((item, index) =>
			parsePorte(item, { ...ctx, path: [...ctx.path, "portes", index] }),
		),
	};

	const ponts_thermiques = val.ponts_thermiques.map((item, index) =>
		parsePontThermique(item, {
			...ctx,
			...enveloppe,
			path: [...ctx.path, "ponts_thermiques", index],
		}),
	);

	return { ...val, ...enveloppe, ponts_thermiques };
};
