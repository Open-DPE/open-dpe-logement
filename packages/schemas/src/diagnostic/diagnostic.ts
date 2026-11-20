import * as z from "zod";
import type { Context } from "../context.js";
import type { Override, EnumValues } from "../utils.js";
import { reference, description } from "../common/common.js";

import {
	ISSUE_CODES,
	addIssue,
	capture,
	checkReferences,
	type Path,
} from "../issues.js";

import { GenerateurSchema, parseGenerateur } from "../generateur/generateur.js";

import {
	type Production,
	ProductionSchema,
	parseProduction,
} from "../production/production.js";

import {
	type Batiment,
	BatimentSchema,
	parseBatiment,
} from "../batiment/batiment.js";

import {
	type Chauffage,
	ChauffageSchema,
	parseChauffage,
	serializeChauffage,
} from "../chauffage/chauffage.js";

import { type Ecs, EcsSchema, parseEcs } from "../ecs/ecs.js";

import {
	type Enveloppe,
	EnveloppeSchema,
	parseEnveloppe,
} from "../enveloppe/enveloppe.js";

import {
	type Refroidissement,
	RefroidissementSchema,
	parseRefroidissement,
} from "../refroidissement/refroidissement.js";

import {
	type Ventilation,
	VentilationSchema,
	parseVentilation,
} from "../ventilation/ventilation.js";

export const Methode = {
	maison: "maison",
	immeuble: "immeuble",
	appartement: "appartement",
} as const;

export type Methode = EnumValues<typeof Methode>;

export const Etiquette = {
	A: "A",
	B: "B",
	C: "C",
	D: "D",
	E: "E",
	F: "F",
	G: "G",
} as const;

export type Etiquette = EnumValues<typeof Etiquette>;

const LogementSchema = z.object({
	description,
	surface_habitable: z
		.number()
		.positive()
		.meta({ title: "Surface habitable", unit: "m²" }),
	hauteur_sous_plafond: z
		.number()
		.positive()
		.meta({ title: "Hauteur sous plafond", unit: "m" }),
});

export type LogementSchema = z.infer<typeof LogementSchema>;

export const DiagnosticSchema = z.object({
	reference,
	date_visite: z.iso.date(),
	date_etablissement: z.iso.date(),
	batiment: BatimentSchema,
	logement: LogementSchema.nullable(),
	enveloppe: EnveloppeSchema,
	chauffage: ChauffageSchema,
	ecs: EcsSchema,
	refroidissement: RefroidissementSchema,
	ventilation: VentilationSchema,
	production: ProductionSchema,
	generateurs: z.array(GenerateurSchema).min(1),
});

export type DiagnosticSchema = z.output<typeof DiagnosticSchema>;

export type Diagnostic = Override<
	DiagnosticSchema,
	{
		batiment: Batiment;
		enveloppe: Enveloppe;
		chauffage: Chauffage;
		ecs: Ecs;
		refroidissement: Refroidissement;
		ventilation: Ventilation;
		production: Production;
	}
>;

export const parseDiagnostic = (
	data: unknown,
): z.ZodSafeParseResult<Diagnostic> => {
	return DiagnosticSchema.transform((val, ctx) => {
		// Chemins des issues à la racine de la donnée, comme les issues de structure.
		const path: Path = [];

		checkReferences({
			entities: val.generateurs,
			issues: ctx,
			path: [...path, "generateurs"],
		});

		// Dates ISO (AAAA-MM-JJ) : l'ordre lexicographique est l'ordre chronologique.
		if (val.date_visite > val.date_etablissement) {
			addIssue({
				issues: ctx,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "date_visite"],
				message:
					"La date de visite doit être antérieure ou égale à la date d'établissement",
			});
		}

		const context: Context = {
			annee_construction: val.batiment.annee_construction,
			annee_visite: new Date(val.date_visite).getFullYear(),
			generateurs: val.generateurs,
			issues: ctx,
			path,
		};

		// Les générateurs non référencés sont conservés : la normalisation
		// n'altère pas la donnée.
		const generateurs = val.generateurs.map((generateur, index) =>
			parseGenerateur(generateur, {
				...context,
				path: [...path, "generateurs", index],
			}),
		);

		// Chaque domaine est normalisé indépendamment des autres, pour enregistrer
		// l'ensemble des issues en une passe. Une `ParseError` donne `undefined` ;
		// toute autre exception (bug) est relancée par `capture`.
		const batiment = capture(() =>
			parseBatiment(val.batiment, {
				...context,
				path: [...path, "batiment"],
			}),
		);

		const refroidissement = capture(() =>
			parseRefroidissement(val.refroidissement, {
				...context,
				path: [...path, "refroidissement"],
			}),
		);

		const ventilation = capture(() =>
			parseVentilation(val.ventilation, {
				...context,
				path: [...path, "ventilation"],
			}),
		);

		const enveloppe = capture(() =>
			parseEnveloppe(val.enveloppe, {
				...context,
				path: [...path, "enveloppe"],
			}),
		);

		const chauffage = capture(() =>
			parseChauffage(val.chauffage, {
				...context,
				path: [...path, "chauffage"],
			}),
		);

		const ecs = capture(() =>
			parseEcs(val.ecs, { ...context, path: [...path, "ecs"] }),
		);

		const production = parseProduction(val.production, {
			...context,
			path: [...path, "production"],
		});

		if (
			!batiment ||
			!refroidissement ||
			!ventilation ||
			!chauffage ||
			!ecs ||
			!enveloppe
		)
			return z.NEVER;

		return {
			...val,
			batiment,
			generateurs,
			chauffage,
			ecs,
			enveloppe,
			refroidissement,
			ventilation,
			production,
		};
	}).safeParse(data);
};

/**
 * Sérialise un diagnostic normalisé : les entités liées sont retirées, seules
 * les références (`reference_xxx`) sont conservées. Le résultat est une donnée
 * d'entrée valide de `parseDiagnostic`.
 *
 * @throws {ZodError} si le diagnostic a été modifié et n'est plus valide
 */
export const serializeDiagnostic = (data: Diagnostic): DiagnosticSchema => ({
	...data,
	enveloppe: EnveloppeSchema.parse(data.enveloppe),
	chauffage: serializeChauffage(data.chauffage),
	ecs: EcsSchema.parse(data.ecs),
	refroidissement: RefroidissementSchema.parse(data.refroidissement),
});
