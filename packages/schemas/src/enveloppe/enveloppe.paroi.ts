import * as z from "zod";
import { bind } from "../issues.js";
import type { Context } from "../context.js";
import { reference, annee } from "../utils.js";
import type { LocalNonChauffe } from "./enveloppe.local-non-chauffe.js";

export const Mitoyennete = z
	.enum({
		exterieur: "exterieur",
		enterre: "enterre",
		vide_sanitaire: "vide_sanitaire",
		terre_plein: "terre_plein",
		sous_sol_non_chauffe: "sous_sol_non_chauffe",
		local_non_chauffe: "local_non_chauffe",
		local_non_residentiel: "local_non_residentiel",
		local_residentiel: "local_residentiel",
		local_non_accessible: "local_non_accessible",
	})
	.meta({ title: "Mitoyenneté" });

export type Mitoyennete = z.infer<typeof Mitoyennete>;

export const TypePose = z
	.enum({
		nu_exterieur: "nu_exterieur",
		nu_interieur: "nu_interieur",
		tunnel: "tunnel",
	})
	.meta({ title: "Type de pose" });

export type TypePose = z.infer<typeof TypePose>;

export const TypeIsolation = z
	.enum({
		iti: "iti",
		ite: "ite",
		itr: "itr",
		iti_ite: "iti_ite",
		itr_iti: "itr_iti",
		itr_ite: "itr_ite",
		itr_iti_ite: "itr_iti_ite",
	})
	.meta({ title: "Type d'isolation" });

export type TypeIsolation = z.infer<typeof TypeIsolation>;

export const Inertie = z
	.enum({
		lourde: "lourde",
		legere: "legere",
	})
	.meta({ title: "Inertie" });

export type Inertie = z.infer<typeof Inertie>;

export const Orientation = z
	.enum({
		nord: "nord",
		sud: "sud",
		est: "est",
		ouest: "ouest",
		horizontale: "horizontale",
	})
	.meta({ title: "Orientation" });

export type Orientation = z.infer<typeof Orientation>;

export const MateriauMenuiserie = z
	.enum({
		pvc: "pvc",
		bois: "bois",
		bois_metal: "bois_metal",
		metal: "metal",
	})
	.meta({ title: "Matériau de menuiserie" });

export type MateriauMenuiserie = z.infer<typeof MateriauMenuiserie>;

export const TypeVitrage = z
	.enum({
		brique_verre: "brique_verre",
		polycarbonate: "polycarbonate",
		simple_vitrage: "simple_vitrage",
		double_vitrage: "double_vitrage",
		double_vitrage_fe: "double_vitrage_fe",
		triple_vitrage: "triple_vitrage",
		triple_vitrage_fe: "triple_vitrage_fe",
	})
	.meta({ title: "Type de vitrage" });

export type TypeVitrage = z.infer<typeof TypeVitrage>;

const IsolationAbsenteSchema = z.object({
	etat: z.literal(false).meta({ title: "État de l'isolation" }),
});

const IsolationInconnueSchema = z.object({
	etat: z.null().meta({ title: "État de l'isolation" }),
});

const IsolationTypeInconnuSchema = z.object({
	etat: z.literal(true).meta({ title: "État de l'isolation" }),
	type: z.null().meta({ title: "Type d'isolation" }),
});

const IsolationConnueSchema = z.object({
	etat: z.literal(true).meta({ title: "État de l'isolation" }),
	type: TypeIsolation,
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

export const IsolationSchema = z.discriminatedUnion("etat", [
	IsolationAbsenteSchema,
	IsolationInconnueSchema,
	z.discriminatedUnion("type", [
		IsolationTypeInconnuSchema,
		IsolationConnueSchema,
	]),
]);

export type IsolationInconnue = z.infer<typeof IsolationInconnueSchema>;
export type IsolationAbsente = z.infer<typeof IsolationAbsenteSchema>;
export type IsolationTypeInconnu = z.infer<typeof IsolationTypeInconnuSchema>;
export type IsolationConnue = z.infer<typeof IsolationConnueSchema>;
export type Isolation = z.infer<typeof IsolationSchema>;

export const PositionLocalNonChauffeSchema = z.object({
	mitoyennete: Mitoyennete.extract([Mitoyennete.enum.local_non_chauffe]).meta({
		title: "Mitoyenneté",
	}),
	reference_local_non_chauffe: reference.meta({
		title: "Référence interne du local non chauffé",
	}),
});

export const PositionAutresSchema = z.object({
	mitoyennete: Mitoyennete.exclude([Mitoyennete.enum.local_non_chauffe]).meta({
		title: "Mitoyenneté",
	}),
	reference_local_non_chauffe: z.null(),
});

type PositionSchema =
	| z.infer<typeof PositionLocalNonChauffeSchema>
	| z.infer<typeof PositionAutresSchema>;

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
