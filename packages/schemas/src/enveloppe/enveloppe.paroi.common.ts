import * as z from "zod";
import { bind, checkAnnee } from "../issues.js";
import type { Context } from "../context.js";
import type { EnumValues } from "../utils.js";
import { reference, annee } from "../common/common.js";
import type { LocalNonChauffe } from "./enveloppe.local-non-chauffe.js";

export const TypeParoi = {
	mur: "mur",
	plancher_bas: "plancher_bas",
	plancher_haut: "plancher_haut",
	baie: "baie",
	porte: "porte",
} as const;

export type TypeParoi = EnumValues<typeof TypeParoi>;

export const Mitoyennete = {
	exterieur: "exterieur",
	enterre: "enterre",
	vide_sanitaire: "vide_sanitaire",
	terre_plein: "terre_plein",
	sous_sol_non_chauffe: "sous_sol_non_chauffe",
	local_non_chauffe: "local_non_chauffe",
	local_non_residentiel: "local_non_residentiel",
	local_residentiel: "local_residentiel",
	local_non_accessible: "local_non_accessible",
} as const;

export type Mitoyennete = EnumValues<typeof Mitoyennete>;

export const TypePose = {
	nu_exterieur: "nu_exterieur",
	nu_interieur: "nu_interieur",
	tunnel: "tunnel",
} as const;

export type TypePose = EnumValues<typeof TypePose>;

export const TypeIsolation = {
	iti: "iti",
	ite: "ite",
	itr: "itr",
	iti_ite: "iti_ite",
	itr_iti: "itr_iti",
	itr_ite: "itr_ite",
	itr_iti_ite: "itr_iti_ite",
} as const;

export type TypeIsolation = EnumValues<typeof TypeIsolation>;

export const Inertie = {
	lourde: "lourde",
	legere: "legere",
} as const;

export type Inertie = EnumValues<typeof Inertie>;

export const Orientation = {
	nord: "nord",
	sud: "sud",
	est: "est",
	ouest: "ouest",
	horizontale: "horizontale",
} as const;

export type Orientation = EnumValues<typeof Orientation>;

export const MateriauMenuiserie = {
	pvc: "pvc",
	bois: "bois",
	bois_metal: "bois_metal",
	metal: "metal",
} as const;

export type MateriauMenuiserie = EnumValues<typeof MateriauMenuiserie>;

export const TypeVitrage = {
	brique_verre: "brique_verre",
	polycarbonate: "polycarbonate",
	simple_vitrage: "simple_vitrage",
	double_vitrage: "double_vitrage",
	double_vitrage_fe: "double_vitrage_fe",
	triple_vitrage: "triple_vitrage",
	triple_vitrage_fe: "triple_vitrage_fe",
} as const;

export type TypeVitrage = EnumValues<typeof TypeVitrage>;

const IsolationAbsenteSchema = z.object({
	etat: z.literal(false).meta({ title: "État de l'isolation" }),
});

export type IsolationAbsenteSchema = z.infer<typeof IsolationAbsenteSchema>;
export type IsolationAbsente = IsolationAbsenteSchema;

const IsolationInconnueSchema = z.object({
	etat: z.null().meta({ title: "État de l'isolation" }),
});

export type IsolationInconnueSchema = z.infer<typeof IsolationInconnueSchema>;
export type IsolationInconnue = IsolationInconnueSchema;

const IsolationConnueSchema = z.object({
	etat: z.literal(true).meta({ title: "État de l'isolation" }),
	type: z.enum(TypeIsolation).nullable().meta({ title: "Type d'isolation" }),
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
	epaisseur: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Épaisseur de l'isolation", unit: "mm" }),
	resistance_thermique: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Résistance thermique connu et justifié", unit: "m².K/W" }),
});

export type IsolationConnueSchema = z.infer<typeof IsolationConnueSchema>;
export type IsolationConnue = IsolationConnueSchema;

export const IsolationSchema = z.discriminatedUnion("etat", [
	IsolationAbsenteSchema,
	IsolationInconnueSchema,
	IsolationConnueSchema,
]);

export type IsolationSchema = z.infer<typeof IsolationSchema>;
export type Isolation = IsolationSchema;

export const PositionLocalNonChauffeSchema = z.object({
	mitoyennete: z
		.enum(Mitoyennete)
		.extract([Mitoyennete.local_non_chauffe])
		.meta({
			title: "Mitoyenneté",
		}),
	reference_local_non_chauffe: reference.meta({
		title: "Référence interne du local non chauffé",
	}),
});

export type PositionLocalNonChauffeSchema = z.infer<
	typeof PositionLocalNonChauffeSchema
>;

export const PositionAutresSchema = z.object({
	mitoyennete: z
		.enum(Mitoyennete)
		.exclude([Mitoyennete.local_non_chauffe])
		.meta({
			title: "Mitoyenneté",
		}),
	reference_local_non_chauffe: z.null(),
});

export type PositionAutresSchema = z.infer<typeof PositionAutresSchema>;

export type PositionSchema =
	PositionLocalNonChauffeSchema | PositionAutresSchema;

export type PositionLiee<P extends PositionSchema> = P extends {
	reference_local_non_chauffe: string;
}
	? P & { local_non_chauffe: LocalNonChauffe }
	: P & { local_non_chauffe: null };

/**
 * Contexte de normalisation des parois : locaux non chauffés déjà normalisés.
 */
export type ParoiContext = Context & {
	locaux_non_chauffes: readonly LocalNonChauffe[];
};

/**
 * Règles :
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré.
 *
 * @throws {ParseError}
 */
export const parsePosition = <P extends PositionSchema>(
	val: P,
	ctx: ParoiContext,
): PositionLiee<P> => {
	const { locaux_non_chauffes, issues, path } = ctx;

	// Assertions : TypeScript ne résout pas un type conditionnel sur un `P` générique.
	if (val.reference_local_non_chauffe === null)
		return { ...val, local_non_chauffe: null } as PositionLiee<P>;

	const local_non_chauffe = bind({
		entities: locaux_non_chauffes,
		reference: val.reference_local_non_chauffe,
		issues,
		path: [...path, "reference_local_non_chauffe"],
		message: "Le local non chauffé référencé n'existe pas",
	});

	return { ...val, local_non_chauffe } as PositionLiee<P>;
};

/**
 * Règles :
 * - L'année de construction est comprise entre l'année de construction du bâtiment et l'année de la visite
 * - L'année de rénovation est comprise entre l'année de construction (bâtiment et paroi) et l'année de la visite
 * - L'année d'installation de l'isolation est comprise entre l'année de construction (bâtiment et paroi) ou de rénovation de la paroi, et l'année de la visite
 *
 * Chaque année n'est vérifiée qu'une fois, contre sa borne inférieure la plus
 * contraignante, pour ne jamais dupliquer une issue.
 */
export const checkAnneesParoi = (
	val: {
		annee_construction: number | null;
		annee_renovation: number | null;
		isolation: IsolationSchema;
	},
	ctx: Context,
): void => {
	const { path } = ctx;
	const construction = Math.max(
		ctx.annee_construction,
		val.annee_construction ?? 0,
	);
	const renovation = Math.max(construction, val.annee_renovation ?? 0);

	checkAnnee(val.annee_construction, {
		...ctx,
		path: [...path, "annee_construction"],
	});

	checkAnnee(val.annee_renovation, {
		...ctx,
		path: [...path, "annee_renovation"],
		annee_construction: construction,
	});

	if (val.isolation.etat && val.isolation.type) {
		checkAnnee(val.isolation.annee_installation, {
			...ctx,
			path: [...path, "isolation", "annee_installation"],
			annee_construction: renovation,
		});
	}
};
