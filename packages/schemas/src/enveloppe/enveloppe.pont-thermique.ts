import * as z from "zod";
import type { Context } from "../context.js";
import { bind } from "../issues.js";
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

export const TypePontThermiqueSchema = z
	.enum(TypePontThermique)
	.meta({ title: "Type de pont thermique" });

export type TypePontThermique = EnumValues<typeof TypePontThermique>;

const _PontThermique = z.object({
	reference,
	description,
	type: TypePontThermiqueSchema,
	longueur: z.number().positive().meta({ title: "Longueur", unit: "m" }),
	kpt: z.number().positive().nullable().meta({
		title: "Valeur du pont thermique connu et justifié",
		unit: "W/m².K",
	}),
	reference_mur: reference.meta({ title: "Référence interne du mur" }),
	reference_paroi: reference.meta({ title: "Référence interne de la paroi" }),
	pont_thermique_partiel: z.boolean().meta({ title: "Pont thermique partiel" }),
});

const PontThermiquePlancherBasMurSchema = _PontThermique
	.omit({ pont_thermique_partiel: true })
	.extend({
		type: TypePontThermiqueSchema.extract([TypePontThermique.plancher_bas_mur]),
	});

const PontThermiquePlancherHautMurSchema = _PontThermique
	.omit({ pont_thermique_partiel: true })
	.extend({
		type: TypePontThermiqueSchema.extract([
			TypePontThermique.plancher_haut_mur,
		]),
	});

const PontThermiqueBaieMurSchema = _PontThermique
	.omit({ pont_thermique_partiel: true })
	.extend({
		type: TypePontThermiqueSchema.extract([TypePontThermique.baie_mur]),
	});

const PontThermiquePorteMurSchema = _PontThermique
	.omit({ pont_thermique_partiel: true })
	.extend({
		type: TypePontThermiqueSchema.extract([TypePontThermique.porte_mur]),
	});

const PontThermiqueRefendMurSchema = _PontThermique
	.omit({ reference_paroi: true })
	.extend({
		type: TypePontThermiqueSchema.extract([TypePontThermique.refend_mur]),
	});

const PontThermiquePlancherIntermediaireMurSchema = _PontThermique
	.omit({ reference_paroi: true })
	.extend({
		type: TypePontThermiqueSchema.extract([
			TypePontThermique.plancher_intermediaire_mur,
		]),
	});

export const PontThermiqueSchema = z.discriminatedUnion("type", [
	PontThermiquePlancherBasMurSchema,
	PontThermiquePlancherHautMurSchema,
	PontThermiqueBaieMurSchema,
	PontThermiquePorteMurSchema,
	PontThermiquePlancherIntermediaireMurSchema,
	PontThermiqueRefendMurSchema,
]);

export type PontThermiqueSchema = z.infer<typeof PontThermiqueSchema>;

export type PontThermiquePlancherBasMurSchema = z.infer<
	typeof PontThermiquePlancherBasMurSchema
>;

export type PontThermiquePlancherHautMurSchema = z.infer<
	typeof PontThermiquePlancherHautMurSchema
>;

export type PontThermiqueBaieMurSchema = z.infer<
	typeof PontThermiqueBaieMurSchema
>;

export type PontThermiquePorteMurSchema = z.infer<
	typeof PontThermiquePorteMurSchema
>;

export type PontThermiqueRefendMurSchema = z.infer<
	typeof PontThermiqueRefendMurSchema
>;

export type PontThermiquePlancherIntermediaireMurSchema = z.infer<
	typeof PontThermiquePlancherIntermediaireMurSchema
>;

export type PontThermique =
	| PontThermiquePlancherBasMur
	| PontThermiquePlancherHautMur
	| PontThermiqueBaieMur
	| PontThermiquePorteMur
	| PontThermiquePlancherIntermediaireMur
	| PontThermiqueRefendMur;

export type PontThermiquePlancherBasMur = PontThermiquePlancherBasMurSchema & {
	mur: Mur;
	paroi: PlancherBas;
};

export type PontThermiquePlancherHautMur =
	PontThermiquePlancherHautMurSchema & { mur: Mur; paroi: PlancherHaut };

export type PontThermiqueBaieMur = PontThermiqueBaieMurSchema & {
	mur: Mur;
	paroi: Baie;
};

export type PontThermiquePorteMur = PontThermiquePorteMurSchema & {
	mur: Mur;
	paroi: Porte;
};

export type PontThermiqueRefendMur = PontThermiqueRefendMurSchema & {
	mur: Mur;
	paroi: null;
};

export type PontThermiquePlancherIntermediaireMur =
	PontThermiquePlancherIntermediaireMurSchema & { mur: Mur; paroi: null };

export function isPontThermiquePlancherBasMur(
	value: PontThermique,
): value is PontThermiquePlancherBasMur {
	return value.type === TypePontThermique.plancher_bas_mur;
}

export function isPontThermiquePlancherHautMur(
	value: PontThermique,
): value is PontThermiquePlancherHautMur {
	return value.type === TypePontThermique.plancher_haut_mur;
}

export function isPontThermiqueBaieMur(
	value: PontThermique,
): value is PontThermiqueBaieMur {
	return value.type === TypePontThermique.baie_mur;
}

export function isPontThermiquePorteMur(
	value: PontThermique,
): value is PontThermiquePorteMur {
	return value.type === TypePontThermique.porte_mur;
}

export function isPontThermiquePlancherIntermediaireMur(
	value: PontThermique,
): value is PontThermiquePlancherIntermediaireMur {
	return value.type === TypePontThermique.plancher_intermediaire_mur;
}

export function isPontThermiqueRefendMur(
	value: PontThermique,
): value is PontThermiqueRefendMur {
	return value.type === TypePontThermique.refend_mur;
}

/**
 * Règles :
 * - Le mur référencé doit correspondre à un mur déclaré
 * - La paroi référencée doit correspondre à une paroi déclarée du type attendu
 *
 * @throws {ParseError}
 */
export const parsePontThermique = (
	val: PontThermiqueSchema,
	ctx: Context & {
		murs: readonly Mur[];
		baies: readonly Baie[];
		portes: readonly Porte[];
		planchers_bas: readonly PlancherBas[];
		planchers_hauts: readonly PlancherHaut[];
	},
): PontThermique => {
	const { issues, path } = ctx;

	const mur = bind({
		entities: ctx.murs,
		reference: val.reference_mur,
		issues,
		path: [...path, "reference_mur"],
		message: "Le mur référencé n'existe pas",
	});

	switch (val.type) {
		case TypePontThermique.plancher_bas_mur: {
			const paroi = bind({
				entities: ctx.planchers_bas,
				reference: val.reference_paroi,
				issues,
				path: [...path, "reference_paroi"],
				message: "Le plancher bas référencé n'existe pas",
			});
			return { ...val, mur, paroi };
		}
		case TypePontThermique.plancher_haut_mur: {
			const paroi = bind({
				entities: ctx.planchers_hauts,
				reference: val.reference_paroi,
				issues,
				path: [...path, "reference_paroi"],
				message: "Le plancher haut référencé n'existe pas",
			});
			return { ...val, mur, paroi };
		}
		case TypePontThermique.baie_mur: {
			const paroi = bind({
				entities: ctx.baies,
				reference: val.reference_paroi,
				issues,
				path: [...path, "reference_paroi"],
				message: "La baie référencée n'existe pas",
			});
			return { ...val, mur, paroi };
		}
		case TypePontThermique.porte_mur: {
			const paroi = bind({
				entities: ctx.portes,
				reference: val.reference_paroi,
				issues,
				path: [...path, "reference_paroi"],
				message: "La porte référencée n'existe pas",
			});
			return { ...val, mur, paroi };
		}
		case TypePontThermique.refend_mur:
		case TypePontThermique.plancher_intermediaire_mur:
			return { ...val, mur, paroi: null };
	}
};
