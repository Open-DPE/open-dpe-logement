import * as z from "zod";
import {
	type Context,
	checkEntityExists,
	checkUniqueReferences,
} from "../parser.js";
import { type Override, type EnumValues, parseSchema } from "../utils.js";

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
	TypePontThermique,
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

/** Collections de parois positionnées, éventuellement sur un local non chauffé. */
const PAROIS = [
	"murs",
	"planchers_bas",
	"planchers_hauts",
	"baies",
	"portes",
] as const;

// Typé par ses collections : `EnveloppeDto` dépend de cette règle.
type ReferencesDto = {
	locaux_non_chauffes: LocalNonChauffeDto[];
	murs: MurDto[];
	planchers_bas: PlancherBasDto[];
	planchers_hauts: PlancherHautDto[];
	baies: BaieDto[];
	portes: PorteDto[];
	ponts_thermiques: PontThermiqueDto[];
};

/**
 * Règle de schéma (`superRefine`) : références internes à l'enveloppe.
 * Une paroi d'un pont thermique n'est recherchée que si son mur existe.
 */
const checkReferences = (val: ReferencesDto, ctx: z.RefinementCtx): void => {
	const { addIssue } = ctx;

	for (const nom of PAROIS) {
		const parois: {
			position: { reference_local_non_chauffe: string | null };
		}[] = val[nom];
		parois.forEach(({ position }, index) => {
			if (position.reference_local_non_chauffe === null) return;
			checkEntityExists(
				position.reference_local_non_chauffe,
				val.locaux_non_chauffes,
				{
					path: [nom, index, "position", "reference_local_non_chauffe"],
					addIssue,
				},
			);
		});
	}

	val.baies.forEach(({ reference, position }, index) => {
		if (!position.reference_baie || position.reference_baie === reference)
			return;
		const path = ["baies", index, "position", "reference_baie"];
		const baie = checkEntityExists(position.reference_baie, val.baies, {
			path,
			addIssue,
		});
		if (baie && baie.position.reference_baie !== reference) {
			addIssue({
				code: "custom",
				path,
				message: "baie référencée sans référence en retour",
			});
		}
	});

	val.ponts_thermiques.forEach((pont, index) => {
		if (pont.type === TypePontThermique.autre) return;

		const mur = checkEntityExists(pont.reference_mur, val.murs, {
			path: ["ponts_thermiques", index, "reference_mur"],
			addIssue,
		});
		if (!mur) return;

		const parois: Partial<Record<TypePontThermique, { reference: string }[]>> =
			{
				[TypePontThermique.plancher_bas_mur]: val.planchers_bas,
				[TypePontThermique.plancher_haut_mur]: val.planchers_hauts,
				[TypePontThermique.baie_mur]: val.baies,
				[TypePontThermique.porte_mur]: val.portes,
			};
		const collection = parois[pont.type];
		if (collection && "reference_paroi" in pont) {
			checkEntityExists(pont.reference_paroi, collection, {
				path: ["ponts_thermiques", index, "reference_paroi"],
				addIssue,
			});
		}
	});
};

export const EnveloppeDto = z
	.object({
		brasseurs_air: z.boolean().meta({ title: "Présence de brasseurs d'air" }),
		exposition_multiple: z
			.boolean()
			.meta({ title: "Exposition au vent de plusieurs façades" }),
		q4pa_conv: z.number().positive().nullable().meta({
			title: "Perméabilité sous 4Pa connue et justifiée",
			unit: "m³/(h.m²)",
		}),
		niveaux: z.array(NiveauDto).min(1).superRefine(checkUniqueReferences).meta({
			title: "Niveaux",
			description: "Références des niveaux uniques",
		}),
		locaux_non_chauffes: z
			.array(LocalNonChauffeDto)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Locaux non chauffés",
				description: "Références des locaux non chauffés uniques",
			}),
		murs: z.array(MurDto).superRefine(checkUniqueReferences).meta({
			title: "Murs",
			description: "Références des murs uniques",
		}),
		planchers_bas: z
			.array(PlancherBasDto)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Planchers bas",
				description: "Références des planchers bas uniques",
			}),
		planchers_hauts: z
			.array(PlancherHautDto)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Planchers hauts",
				description: "Références des planchers hauts uniques",
			}),
		baies: z.array(BaieDto).superRefine(checkUniqueReferences).meta({
			title: "Baies",
			description: "Références des baies uniques",
		}),
		portes: z.array(PorteDto).superRefine(checkUniqueReferences).meta({
			title: "Portes",
			description: "Références des portes uniques",
		}),
		ponts_thermiques: z
			.array(PontThermiqueDto)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Ponts thermiques",
				description: "Références des ponts thermiques uniques",
			}),
	})
	.superRefine(checkReferences)
	.meta({
		title: "Enveloppe",
		description:
			"Références des locaux non chauffés, des baies associées et des parois des ponts thermiques pointant vers des entités existantes de l'enveloppe. Baies associées réciproquement",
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

export const parseEnveloppe = (val: EnveloppeDto, ctx: Context): Enveloppe => {
	const enveloppe = {
		locaux_non_chauffes: val.locaux_non_chauffes.map(parseLocalNonChauffe),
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

	const ponts_thermiques = val.ponts_thermiques.map((item) =>
		parsePontThermique(item, enveloppe),
	);

	return { ...val, ...enveloppe, ponts_thermiques };
};

/**
 * Valide l'enveloppe, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseEnveloppeDto = (val: unknown): EnveloppeDto =>
	parseSchema(val, EnveloppeDto);
