import * as z from "zod";
import { type Context, checkEntityExists } from "../parser.js";
import type { EnumValues } from "../utils.js";
import { reference, description } from "../common/common.js";
import { type Mur } from "./enveloppe.mur.js";
import { type PlancherBas } from "./enveloppe.plancher-bas.js";
import { type PlancherHaut } from "./enveloppe.plancher-haut.js";
import { type Baie } from "./enveloppe.baie.js";
import { type Porte } from "./enveloppe.porte.js";

export const TypePontThermique = {
	plancher_bas_mur: "plancher_bas_mur",
	plancher_haut_mur: "plancher_haut_mur",
	refend_mur: "refend_mur",
	plancher_intermediaire_mur: "plancher_intermediaire_mur",
	porte_mur: "porte_mur",
	baie_mur: "baie_mur",
} as const;

export type TypePontThermique = EnumValues<typeof TypePontThermique>;

const PontThermiqueBaseDto = z.object({
	reference,
	description,
	type: z.enum(TypePontThermique).meta({ title: "Type de pont thermique" }),
	longueur: z.number().positive().meta({ title: "Longueur", unit: "m" }),
	kpt: z.number().positive().nullable().meta({
		title: "Valeur du pont thermique connu et justifié",
		unit: "W/m².K",
	}),
	reference_mur: reference.meta({ title: "Référence interne du mur" }),
	reference_paroi: reference.meta({ title: "Référence interne de la paroi" }),
	pont_thermique_partiel: z.boolean().meta({ title: "Pont thermique partiel" }),
});

const PontThermiquePlancherBasMurDto = PontThermiqueBaseDto.omit({
	pont_thermique_partiel: true,
}).extend({
	type: PontThermiqueBaseDto.shape.type.extract([
		TypePontThermique.plancher_bas_mur,
	]),
});

const PontThermiquePlancherHautMurDto = PontThermiqueBaseDto.omit({
	pont_thermique_partiel: true,
}).extend({
	type: PontThermiqueBaseDto.shape.type.extract([
		TypePontThermique.plancher_haut_mur,
	]),
});

const PontThermiqueBaieMurDto = PontThermiqueBaseDto.omit({
	pont_thermique_partiel: true,
}).extend({
	type: PontThermiqueBaseDto.shape.type.extract([TypePontThermique.baie_mur]),
});

const PontThermiquePorteMurDto = PontThermiqueBaseDto.omit({
	pont_thermique_partiel: true,
}).extend({
	type: PontThermiqueBaseDto.shape.type.extract([TypePontThermique.porte_mur]),
});

const PontThermiqueRefendMurDto = PontThermiqueBaseDto.omit({
	reference_paroi: true,
}).extend({
	type: PontThermiqueBaseDto.shape.type.extract([TypePontThermique.refend_mur]),
});

const PontThermiquePlancherIntermediaireMurDto = PontThermiqueBaseDto.omit({
	reference_paroi: true,
}).extend({
	type: PontThermiqueBaseDto.shape.type.extract([
		TypePontThermique.plancher_intermediaire_mur,
	]),
});

export const PontThermiqueDto = z.discriminatedUnion("type", [
	PontThermiquePlancherBasMurDto,
	PontThermiquePlancherHautMurDto,
	PontThermiqueBaieMurDto,
	PontThermiquePorteMurDto,
	PontThermiquePlancherIntermediaireMurDto,
	PontThermiqueRefendMurDto,
]);

export type PontThermiqueDto = z.infer<typeof PontThermiqueDto>;

export type PontThermiquePlancherBasMurDto = z.infer<
	typeof PontThermiquePlancherBasMurDto
>;

export type PontThermiquePlancherHautMurDto = z.infer<
	typeof PontThermiquePlancherHautMurDto
>;

export type PontThermiqueBaieMurDto = z.infer<typeof PontThermiqueBaieMurDto>;

export type PontThermiquePorteMurDto = z.infer<typeof PontThermiquePorteMurDto>;

export type PontThermiqueRefendMurDto = z.infer<
	typeof PontThermiqueRefendMurDto
>;

export type PontThermiquePlancherIntermediaireMurDto = z.infer<
	typeof PontThermiquePlancherIntermediaireMurDto
>;

export type PontThermique =
	| PontThermiquePlancherBasMur
	| PontThermiquePlancherHautMur
	| PontThermiqueBaieMur
	| PontThermiquePorteMur
	| PontThermiquePlancherIntermediaireMur
	| PontThermiqueRefendMur;

export type PontThermiquePlancherBasMur = PontThermiquePlancherBasMurDto & {
	mur: Mur;
	paroi: PlancherBas;
};

export type PontThermiquePlancherHautMur = PontThermiquePlancherHautMurDto & {
	mur: Mur;
	paroi: PlancherHaut;
};

export type PontThermiqueBaieMur = PontThermiqueBaieMurDto & {
	mur: Mur;
	paroi: Baie;
};

export type PontThermiquePorteMur = PontThermiquePorteMurDto & {
	mur: Mur;
	paroi: Porte;
};

export type PontThermiqueRefendMur = PontThermiqueRefendMurDto & {
	mur: Mur;
	paroi: null;
};

export type PontThermiquePlancherIntermediaireMur =
	PontThermiquePlancherIntermediaireMurDto & { mur: Mur; paroi: null };

export function isPontThermiquePlancherBasMur(
	value: PontThermiqueDto,
): value is PontThermiquePlancherBasMurDto;

export function isPontThermiquePlancherBasMur(
	value: PontThermique,
): value is PontThermiquePlancherBasMur;

export function isPontThermiquePlancherBasMur(
	value: PontThermique | PontThermiqueDto,
): value is PontThermiquePlancherBasMur | PontThermiquePlancherBasMurDto {
	return value.type === TypePontThermique.plancher_bas_mur;
}

export function isPontThermiquePlancherHautMur(
	value: PontThermiqueDto,
): value is PontThermiquePlancherHautMurDto;

export function isPontThermiquePlancherHautMur(
	value: PontThermique,
): value is PontThermiquePlancherHautMur;

export function isPontThermiquePlancherHautMur(
	value: PontThermique | PontThermiqueDto,
): value is PontThermiquePlancherHautMur | PontThermiquePlancherHautMurDto {
	return value.type === TypePontThermique.plancher_haut_mur;
}

export function isPontThermiqueBaieMur(
	value: PontThermiqueDto,
): value is PontThermiqueBaieMurDto;

export function isPontThermiqueBaieMur(
	value: PontThermique,
): value is PontThermiqueBaieMur;

export function isPontThermiqueBaieMur(
	value: PontThermique | PontThermiqueDto,
): value is PontThermiqueBaieMur | PontThermiqueBaieMurDto {
	return value.type === TypePontThermique.baie_mur;
}

export function isPontThermiquePorteMur(
	value: PontThermiqueDto,
): value is PontThermiquePorteMurDto;

export function isPontThermiquePorteMur(
	value: PontThermique,
): value is PontThermiquePorteMur;

export function isPontThermiquePorteMur(
	value: PontThermique | PontThermiqueDto,
): value is PontThermiquePorteMur | PontThermiquePorteMurDto {
	return value.type === TypePontThermique.porte_mur;
}

export function isPontThermiquePlancherIntermediaireMur(
	value: PontThermiqueDto,
): value is PontThermiquePlancherIntermediaireMurDto;

export function isPontThermiquePlancherIntermediaireMur(
	value: PontThermique,
): value is PontThermiquePlancherIntermediaireMur;

export function isPontThermiquePlancherIntermediaireMur(
	value: PontThermique | PontThermiqueDto,
): value is
	| PontThermiquePlancherIntermediaireMur
	| PontThermiquePlancherIntermediaireMurDto {
	return value.type === TypePontThermique.plancher_intermediaire_mur;
}

export function isPontThermiqueRefendMur(
	value: PontThermiqueDto,
): value is PontThermiqueRefendMurDto;

export function isPontThermiqueRefendMur(
	value: PontThermique,
): value is PontThermiqueRefendMur;

export function isPontThermiqueRefendMur(
	value: PontThermique | PontThermiqueDto,
): value is PontThermiqueRefendMur | PontThermiqueRefendMurDto {
	return value.type === TypePontThermique.refend_mur;
}

/**
 * @assert référence du mur pointe vers un mur existant
 * @assert référence de la paroi pointe vers une paroi existante du type attendu
 */
export const parsePontThermique = (
	val: PontThermiqueDto,
	ctx: Context & {
		murs: readonly Mur[];
		baies: readonly Baie[];
		portes: readonly Porte[];
		planchers_bas: readonly PlancherBas[];
		planchers_hauts: readonly PlancherHaut[];
	},
): PontThermique => {
	const mur = checkEntityExists(val.reference_mur, ctx.murs, {
		...ctx,
		path: [...ctx.path, "reference_mur"],
	});

	if (!mur) return z.NEVER;

	switch (val.type) {
		case TypePontThermique.plancher_bas_mur: {
			const paroi = checkEntityExists(val.reference_paroi, ctx.planchers_bas, {
				...ctx,
				path: [...ctx.path, "reference_paroi"],
			});
			return paroi ? { ...val, mur, paroi } : z.NEVER;
		}
		case TypePontThermique.plancher_haut_mur: {
			const paroi = checkEntityExists(
				val.reference_paroi,
				ctx.planchers_hauts,
				{
					...ctx,
					path: [...ctx.path, "reference_paroi"],
				},
			);
			return paroi ? { ...val, mur, paroi } : z.NEVER;
		}
		case TypePontThermique.baie_mur: {
			const paroi = checkEntityExists(val.reference_paroi, ctx.baies, {
				...ctx,
				path: [...ctx.path, "reference_paroi"],
			});
			return paroi ? { ...val, mur, paroi } : z.NEVER;
		}
		case TypePontThermique.porte_mur: {
			const paroi = checkEntityExists(val.reference_paroi, ctx.portes, {
				...ctx,
				path: [...ctx.path, "reference_paroi"],
			});
			return paroi ? { ...val, mur, paroi } : z.NEVER;
		}
		default:
			return { ...val, mur, paroi: null };
	}
};
