import * as z from "zod";
import { type Override, reference, description } from "../utils.js";
import { type Issues, capture, checkReferences } from "../issues.js";
import type { Context } from "../context.js";
import { Generateur } from "./diagnostic.generateur.js";

import { type Production, ProductionSchema } from "../production/production.js";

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
	generateurs: z.array(Generateur).min(1),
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
		const path = ["diagnostic"];

		checkReferences({
			entities: val.generateurs,
			issues: ctx,
			path: [...path, "generateurs"],
		});

		if (val.date_visite > val.date_etablissement) {
			ctx.addIssue({
				code: "custom",
				path: [...path, "date_visite"],
				message:
					"La date de visite ne peut pas être postérieure à la date d'établissement",
			});
		}

		const { generateurs } = val;

		const context: Context = {
			annee_construction: val.batiment.annee_construction,
			annee_etablissement: new Date(val.date_etablissement).getFullYear(),
			generateurs,
			issues: ctx,
			path,
		};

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
		};
	}).safeParse(data);
};

/*
export const checkDiagnostic = (props: {
	data: DiagnosticSchema;
	issues: Issues;
}): void => {
	const { data, issues } = props;

	checkReferences({
		entities: data.generateurs,
		issues,
		path: [...PATH, "generateurs"],
	});

	if (new Date(data.date_visite) > new Date(data.date_etablissement)) {
		issues.addIssue({
			code: "custom",
			path: ["date_visite"],
			message:
				"La date de visite ne peut pas être supérieure à la date d'établissement.",
			params: { code: "UNPROCESSABLE" },
		});
	}

	const { batiment, enveloppe, chauffage, ecs, ventilation } = data;
	const annee_construction = batiment.annee_construction;
	const annee_etablissement = new Date(data.date_etablissement).getFullYear();

	data.generateurs.forEach((item, index) =>
		checkAnnee({
			value: item.annee_installation,
			annee_construction,
			annee_etablissement,
			issues,
			path: [...PATH, "generateurs", index, "annee_installation"],
		}),
	);

	checkBatiment({ batiment, annee_etablissement, issues });

	checkChauffage({
		chauffage,
		annee_construction,
		annee_etablissement,
		issues,
	});

	checkEcs({ ecs, annee_construction, annee_etablissement, issues });

	checkEnveloppe({
		enveloppe,
		annee_construction,
		annee_etablissement,
		issues,
	});

	checkVentilation({
		ventilation,
		annee_construction,
		annee_etablissement,
		issues,
	});
};

export const parseDiagnostic = (props: {
	data: DiagnosticSchema;
	issues: Issues;
}): Diagnostic | undefined => {
	const { data, issues } = props;

	// Suppression des générateurs orphelins
	const generateurs = data.generateurs.filter(
		(e) =>
			data.chauffage.installations.some((i) =>
				i.systemes.some((s) => s.reference_generateur === e.reference),
			) ||
			data.ecs.installations.some((i) =>
				i.systemes.some((s) => s.reference_generateur === e.reference),
			) ||
			data.refroidissement.installations.some((i) =>
				i.systemes.some((s) => s.reference_generateur === e.reference),
			),
	);

	const chauffage = parseChauffage({
		data: data.chauffage,
		generateurs,
		issues,
	});

	const ecs = parseEcs({ data: val.ecs, generateurs, issues });

	const refroidissement = parseRefroidissement({
		data: val.refroidissement,
		generateurs,
		issues,
	});

	const enveloppe = parseEnveloppe({ data: val.enveloppe, issues });

	return chauffage && ecs && refroidissement && enveloppe
		? { ...val, chauffage, ecs, refroidissement, enveloppe, generateurs }
		: z.NEVER;
};
*/
export const serializeDiagnostic = (data: Diagnostic): DiagnosticSchema => ({
	...data,
	enveloppe: EnveloppeSchema.parse(data.enveloppe),
	chauffage: serializeChauffage(data.chauffage),
	ecs: EcsSchema.parse(data.ecs),
	refroidissement: RefroidissementSchema.parse(data.refroidissement),
});
