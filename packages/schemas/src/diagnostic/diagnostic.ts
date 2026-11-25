import * as z from "zod";
import { reference, description } from "../common/common.js";
import { ValidationError } from "../errors.js";
import { checkUniqueReferences } from "../parser.js";
import type { Override, EnumValues } from "../utils.js";

import { GenerateurDto, parseGenerateur } from "../generateur/generateur.js";

import {
	type Batiment,
	BatimentDto,
	parseBatiment,
} from "../batiment/batiment.js";

import {
	type Chauffage,
	ChauffageDto,
	parseChauffage,
} from "../chauffage/chauffage.js";

import { type Ecs, EcsDto, parseEcs } from "../ecs/ecs.js";

import {
	type Enveloppe,
	EnveloppeDto,
	parseEnveloppe,
} from "../enveloppe/enveloppe.js";

import {
	type Refroidissement,
	RefroidissementDto,
	parseRefroidissement,
} from "../refroidissement/refroidissement.js";

import {
	type Ventilation,
	VentilationDto,
	parseVentilation,
} from "../ventilation/ventilation.js";

import {
	type Production,
	ProductionDto,
	parseProduction,
} from "../production/production.js";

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

const LogementDto = z.object({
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

export type LogementDto = z.infer<typeof LogementDto>;

export const DiagnosticDto = z
	.object({
		reference,
		date_visite: z.iso.date(),
		date_etablissement: z.iso.date(),
		batiment: BatimentDto,
		logement: LogementDto.nullable(),
		enveloppe: EnveloppeDto,
		chauffage: ChauffageDto,
		ecs: EcsDto,
		refroidissement: RefroidissementDto,
		ventilation: VentilationDto,
		production: ProductionDto,
		generateurs: z.array(GenerateurDto).min(1),
	})
	.superRefine((val, ctx) => {
		parse(val, ctx);
	});

export type DiagnosticDto = z.infer<typeof DiagnosticDto>;

export type Diagnostic = Override<
	DiagnosticDto,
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

/**
 * @assert date d'établissement supérieure ou égale à la date de visite
 * @assert références des générateurs uniques
 */
const parse = (val: DiagnosticDto, ctx: z.RefinementCtx): Diagnostic => {
	if (val.date_etablissement < val.date_visite) {
		ctx.addIssue({
			code: "custom",
			path: ["date_etablissement"],
			message: "date d'établissement inférieure à la date de visite",
		});
	}

	checkUniqueReferences(val.generateurs, {
		...ctx,
		path: ["generateurs"],
	});

	return {
		...val,
		batiment: parseBatiment(val.batiment, {
			...ctx,
			payload: val,
			path: ["batiment"],
		}),
		generateurs: val.generateurs.map((generateur, index) =>
			parseGenerateur(generateur, {
				...ctx,
				payload: val,
				path: ["generateurs", index],
			}),
		),
		chauffage: parseChauffage(val.chauffage, {
			...ctx,
			payload: val,
			path: ["chauffage"],
		}),
		ecs: parseEcs(val.ecs, {
			...ctx,
			payload: val,
			path: ["ecs"],
		}),
		enveloppe: parseEnveloppe(val.enveloppe, {
			...ctx,
			payload: val,
			path: ["enveloppe"],
		}),
		refroidissement: parseRefroidissement(val.refroidissement, {
			...ctx,
			payload: val,
			path: ["refroidissement"],
		}),
		ventilation: parseVentilation(val.ventilation, {
			...ctx,
			payload: val,
			path: ["ventilation"],
		}),
		production: parseProduction(val.production, {
			...ctx,
			payload: val,
			path: ["production"],
		}),
	};
};

export const parseDiagnosticDto = (data: unknown): DiagnosticDto => {
	const parsed = DiagnosticDto.safeParse(data);
	if (!parsed.success) throw new ValidationError(parsed.error);
	return parsed.data;
};

export const parseDiagnostic = (data: unknown): Diagnostic => {
	const parsed = DiagnosticDto.transform(parse).safeParse(data);
	if (!parsed.success) throw new ValidationError(parsed.error);
	return parsed.data;
};

export const serializeDiagnostic = (data: Diagnostic): DiagnosticDto => {
	const parsed = DiagnosticDto.safeParse({
		...data,
		chauffage: {
			...data.chauffage,
			cascades: data.chauffage.cascades.map((cascade) => ({
				...cascade,
				generateurs: cascade.generateurs.map(({ reference }) => reference),
			})),
		},
	});
	if (!parsed.success) throw new ValidationError(parsed.error);
	return parsed.data;
};
