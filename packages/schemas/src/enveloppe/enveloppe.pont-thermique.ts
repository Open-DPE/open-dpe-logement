import * as z from "zod";
import { findEntity } from "../parser.js";
import { type EnumValues, parseSchema } from "../utils.js";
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
	autre: "autre",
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
})
	.extend({
		type: PontThermiqueBaseDto.shape.type.extract([
			TypePontThermique.plancher_bas_mur,
		]),
	})
	.meta({ title: "Pont thermique Plancher bas / Mur" });

export type PontThermiquePlancherBasMurDto = z.infer<
	typeof PontThermiquePlancherBasMurDto
>;

export type PontThermiquePlancherBasMur = PontThermiquePlancherBasMurDto & {
	mur: Mur;
	paroi: PlancherBas;
};

const PontThermiquePlancherHautMurDto = PontThermiqueBaseDto.omit({
	pont_thermique_partiel: true,
})
	.extend({
		type: PontThermiqueBaseDto.shape.type.extract([
			TypePontThermique.plancher_haut_mur,
		]),
	})
	.meta({ title: "Pont thermique Plancher haut / Mur" });

export type PontThermiquePlancherHautMurDto = z.infer<
	typeof PontThermiquePlancherHautMurDto
>;

export type PontThermiquePlancherHautMur = PontThermiquePlancherHautMurDto & {
	mur: Mur;
	paroi: PlancherHaut;
};

const PontThermiqueBaieMurDto = PontThermiqueBaseDto.omit({
	pont_thermique_partiel: true,
})
	.extend({
		type: PontThermiqueBaseDto.shape.type.extract([TypePontThermique.baie_mur]),
	})
	.meta({ title: "Pont thermique Baie / Mur" });

export type PontThermiqueBaieMurDto = z.infer<typeof PontThermiqueBaieMurDto>;

export type PontThermiqueBaieMur = PontThermiqueBaieMurDto & {
	mur: Mur;
	paroi: Baie;
};

const PontThermiquePorteMurDto = PontThermiqueBaseDto.omit({
	pont_thermique_partiel: true,
})
	.extend({
		type: PontThermiqueBaseDto.shape.type.extract([
			TypePontThermique.porte_mur,
		]),
	})
	.meta({ title: "Pont thermique Porte / Mur" });

export type PontThermiquePorteMurDto = z.infer<typeof PontThermiquePorteMurDto>;

export type PontThermiquePorteMur = PontThermiquePorteMurDto & {
	mur: Mur;
	paroi: Porte;
};

const PontThermiqueRefendMurDto = PontThermiqueBaseDto.omit({
	reference_paroi: true,
})
	.extend({
		type: PontThermiqueBaseDto.shape.type.extract([
			TypePontThermique.refend_mur,
		]),
	})
	.meta({ title: "Pont thermique Refend / Mur" });

export type PontThermiqueRefendMurDto = z.infer<
	typeof PontThermiqueRefendMurDto
>;

export type PontThermiqueRefendMur = PontThermiqueRefendMurDto & {
	mur: Mur;
	paroi: null;
};

const PontThermiquePlancherIntermediaireMurDto = PontThermiqueBaseDto.omit({
	reference_paroi: true,
})
	.extend({
		type: PontThermiqueBaseDto.shape.type.extract([
			TypePontThermique.plancher_intermediaire_mur,
		]),
	})
	.meta({ title: "Pont thermique Plancher intermédiaire / Mur" });

export type PontThermiquePlancherIntermediaireMurDto = z.infer<
	typeof PontThermiquePlancherIntermediaireMurDto
>;

export type PontThermiquePlancherIntermediaireMur =
	PontThermiquePlancherIntermediaireMurDto & { mur: Mur; paroi: null };

const PontThermiqueAutreDto = PontThermiqueBaseDto.omit({
	reference_mur: true,
	reference_paroi: true,
})
	.extend({
		type: PontThermiqueBaseDto.shape.type.extract([TypePontThermique.autre]),
		kpt: PontThermiqueBaseDto.shape.kpt.unwrap(),
	})
	.meta({
		title: "Autre pont thermique",
		description:
			"Variante spécifique aux conversions des données depuis l'observatoire DPE-Audit",
	});

export type PontThermiqueAutreDto = z.infer<typeof PontThermiqueAutreDto>;
export type PontThermiqueAutre = PontThermiqueAutreDto;

export const PontThermiqueDto = z.discriminatedUnion("type", [
	PontThermiquePlancherBasMurDto,
	PontThermiquePlancherHautMurDto,
	PontThermiqueBaieMurDto,
	PontThermiquePorteMurDto,
	PontThermiquePlancherIntermediaireMurDto,
	PontThermiqueRefendMurDto,
	PontThermiqueAutreDto,
]);

export type PontThermiqueDto = z.infer<typeof PontThermiqueDto>;

export type PontThermique =
	| PontThermiquePlancherBasMur
	| PontThermiquePlancherHautMur
	| PontThermiqueBaieMur
	| PontThermiquePorteMur
	| PontThermiquePlancherIntermediaireMur
	| PontThermiqueRefendMur
	| PontThermiqueAutre;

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

export function isPontThermiqueAutre(
	value: PontThermiqueDto,
): value is PontThermiqueAutreDto;

export function isPontThermiqueAutre(
	value: PontThermique,
): value is PontThermiqueAutre;

export function isPontThermiqueAutre(
	value: PontThermique | PontThermiqueDto,
): value is PontThermiqueAutre | PontThermiqueAutreDto {
	return value.type === TypePontThermique.autre;
}

// L'existence du mur et de la paroi est contrôlée par le schéma de l'enveloppe.
export const parsePontThermique = (
	val: PontThermiqueDto,
	ctx: {
		murs: readonly Mur[];
		baies: readonly Baie[];
		portes: readonly Porte[];
		planchers_bas: readonly PlancherBas[];
		planchers_hauts: readonly PlancherHaut[];
	},
): PontThermique => {
	if (val.type === TypePontThermique.autre) return val;

	const mur = findEntity(val.reference_mur, ctx.murs);
	if (!mur) return z.NEVER;

	switch (val.type) {
		case TypePontThermique.plancher_bas_mur: {
			const paroi = findEntity(val.reference_paroi, ctx.planchers_bas);
			return paroi ? { ...val, mur, paroi } : z.NEVER;
		}
		case TypePontThermique.plancher_haut_mur: {
			const paroi = findEntity(val.reference_paroi, ctx.planchers_hauts);
			return paroi ? { ...val, mur, paroi } : z.NEVER;
		}
		case TypePontThermique.baie_mur: {
			const paroi = findEntity(val.reference_paroi, ctx.baies);
			return paroi ? { ...val, mur, paroi } : z.NEVER;
		}
		case TypePontThermique.porte_mur: {
			const paroi = findEntity(val.reference_paroi, ctx.portes);
			return paroi ? { ...val, mur, paroi } : z.NEVER;
		}
		default:
			return { ...val, mur, paroi: null };
	}
};

/**
 * Valide un pont thermique, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parsePontThermiqueDto = (val: unknown): PontThermiqueDto =>
	parseSchema(val, PontThermiqueDto);
