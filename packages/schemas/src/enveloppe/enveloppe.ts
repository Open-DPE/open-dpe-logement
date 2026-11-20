import * as z from "zod";
import type { Context } from "../context.js";
import type { Override, EnumValues } from "../utils.js";
import { ParseError, capture, checkReferences, parseAll } from "../issues.js";

import { type Niveau, NiveauSchema } from "./enveloppe.niveau.js";

import {
	type LocalNonChauffe,
	LocalNonChauffeSchema,
	parseLocalNonChauffe,
} from "./enveloppe.local-non-chauffe.js";

import { type Baie, BaieSchema, parseBaie } from "./enveloppe.baie.js";
import { type Porte, PorteSchema, parsePorte } from "./enveloppe.porte.js";
import { type Mur, MurSchema, parseMur } from "./enveloppe.mur.js";

import {
	type PlancherBas,
	PlancherBasSchema,
	parsePlancherBas,
} from "./enveloppe.plancher-bas.js";

import {
	type PlancherHaut,
	PlancherHautSchema,
	parsePlancherHaut,
} from "./enveloppe.plancher-haut.js";

import {
	type PontThermique,
	PontThermiqueSchema,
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

export const EnveloppeSchema = z.object({
	brasseurs_air: z.boolean().meta({ title: "Présence de brasseurs d'air" }),
	exposition_multiple: z
		.boolean()
		.meta({ title: "Exposition au vent de plusieurs façades" }),
	q4pa_conv: z.number().positive().nullable().meta({
		title: "Perméabilité sous 4Pa connue et justifiée",
		unit: "m³/(h.m²)",
	}),
	niveaux: z.array(NiveauSchema).min(1).meta({ title: "Niveaux" }),
	locaux_non_chauffes: z
		.array(LocalNonChauffeSchema)
		.meta({ title: "Locaux non chauffés" }),
	murs: z.array(MurSchema).meta({ title: "Murs" }),
	planchers_bas: z.array(PlancherBasSchema).meta({ title: "Planchers bas" }),
	planchers_hauts: z
		.array(PlancherHautSchema)
		.meta({ title: "Planchers hauts" }),
	baies: z.array(BaieSchema).meta({ title: "Baies" }),
	portes: z.array(PorteSchema).meta({ title: "Portes" }),
	ponts_thermiques: z
		.array(PontThermiqueSchema)
		.meta({ title: "Ponts thermiques" }),
});

export type EnveloppeSchema = z.infer<typeof EnveloppeSchema>;

export type Enveloppe = Override<
	EnveloppeSchema,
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
 * Règles :
 * - Unicité des références des locaux non chauffés, murs, planchers bas, planchers hauts, baies, portes et ponts thermiques
 *
 * @throws {ParseError}
 */
export const parseEnveloppe = (
	val: EnveloppeSchema,
	ctx: Context,
): Enveloppe => {
	const { issues, path } = ctx;
	(
		[
			"locaux_non_chauffes",
			"murs",
			"planchers_bas",
			"planchers_hauts",
			"baies",
			"portes",
			"ponts_thermiques",
		] as const
	).forEach((nom) =>
		checkReferences({ entities: val[nom], issues, path: [...path, nom] }),
	);

	const locaux_non_chauffes = parseAll(val.locaux_non_chauffes, (item, index) =>
		parseLocalNonChauffe(item, {
			...ctx,
			path: [...path, "locaux_non_chauffes", index],
		}),
	);

	const context = { ...ctx, locaux_non_chauffes };

	// Chaque collection de parois est normalisée même si une autre échoue,
	// pour enregistrer l'ensemble des issues en une passe.
	const murs = capture(() =>
		parseAll(val.murs, (item, index) =>
			parseMur(item, { ...context, path: [...path, "murs", index] }),
		),
	);

	const planchers_bas = capture(() =>
		parseAll(val.planchers_bas, (item, index) =>
			parsePlancherBas(item, {
				...context,
				path: [...path, "planchers_bas", index],
			}),
		),
	);

	const planchers_hauts = capture(() =>
		parseAll(val.planchers_hauts, (item, index) =>
			parsePlancherHaut(item, {
				...context,
				path: [...path, "planchers_hauts", index],
			}),
		),
	);

	const portes = capture(() =>
		parseAll(val.portes, (item, index) =>
			parsePorte(item, { ...context, path: [...path, "portes", index] }),
		),
	);

	const baies = capture(() =>
		parseAll(val.baies, (item, index) =>
			parseBaie(item, {
				...context,
				baies: val.baies,
				path: [...path, "baies", index],
			}),
		),
	);

	// Les ponts thermiques ne sont liés que si toutes les parois sont valides :
	// une paroi en échec produirait une seconde issue `NOT_FOUND`.
	if (!murs || !planchers_bas || !planchers_hauts || !portes || !baies)
		throw new ParseError();

	const ponts_thermiques = parseAll(val.ponts_thermiques, (item, index) =>
		parsePontThermique(item, {
			...ctx,
			murs,
			planchers_bas,
			planchers_hauts,
			baies,
			portes,
			path: [...path, "ponts_thermiques", index],
		}),
	);

	return {
		...val,
		locaux_non_chauffes,
		murs,
		planchers_bas,
		planchers_hauts,
		baies,
		portes,
		ponts_thermiques,
	};
};
