import * as z from "zod";
import { type Override, reference, description, annee } from "../utils.js";
import { addIssue, ISSUE_CODES } from "../issues.js";
import {
	Inertie,
	IsolationSchema,
	PositionLocalNonChauffeSchema,
	PositionAutresSchema,
	type PositionLiee,
	type ParoiContext,
	parsePosition,
} from "./enveloppe.paroi.js";

export const MateriauMur = z
	.enum({
		pierre_moellons: "pierre_moellons",
		pierre_moellons_avec_remplissage: "pierre_moellons_avec_remplissage",
		pise_ou_beton_terre: "pise_ou_beton_terre",
		pan_bois_sans_remplissage: "pan_bois_sans_remplissage",
		pan_bois_avec_remplissage: "pan_bois_avec_remplissage",
		bois_rondin: "bois_rondin",
		brique_pleine_simple: "brique_pleine_simple",
		brique_pleine_double_avec_lame_air: "brique_pleine_double_avec_lame_air",
		brique_creuse: "brique_creuse",
		bloc_beton_plein: "bloc_beton_plein",
		bloc_beton_creux: "bloc_beton_creux",
		beton_banche: "beton_banche",
		beton_machefer: "beton_machefer",
		brique_terre_cuite_alveolaire: "brique_terre_cuite_alveolaire",
		sandwich_beton_isolant_beton_sans_isolation_rapportee:
			"sandwich_beton_isolant_beton_sans_isolation_rapportee",
		cloison_platre: "cloison_platre",
		ossature_bois_sans_remplissage: "ossature_bois_sans_remplissage",
		ossature_bois_avec_remplissage_tout_venant:
			"ossature_bois_avec_remplissage_tout_venant",
		ossature_bois_avec_remplissage_isolant:
			"ossature_bois_avec_remplissage_isolant",
		beton_cellulaire: "beton_cellulaire",
		autres: "autres",
	})
	.meta({ title: "Matériau" });

export type MateriauMur = z.infer<typeof MateriauMur>;

export const Doublage = z
	.enum({
		sans_doublage: "sans_doublage",
		indetermine: "indetermine",
		lame_air_inferieur_15mm: "lame_air_inferieur_15mm",
		lame_air_superieur_15mm: "lame_air_superieur_15mm",
		materiaux_connu: "materiaux_connu",
	})
	.meta({ title: "Doublage" });

export type Doublage = z.infer<typeof Doublage>;

const Composant = z.object({
	materiau: MateriauMur,
	epaisseur: z.number().positive().meta({ title: "Épaisseur", unit: "cm" }),
	materiau_ancien: z.boolean().meta({ title: "Matériau ancien" }),
	u0: z.number().positive().nullable().meta({
		title: "Coefficient de transmission thermique nu connu et justifié",
		unit: "W/m².K",
	}),
});

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
});

export const PositionSchema = z.discriminatedUnion("mitoyennete", [
	PositionLocalNonChauffeSchema.extend(_PositionSchema.shape),
	PositionAutresSchema.extend(_PositionSchema.shape),
]);

type PositionSchema = z.infer<typeof PositionSchema>;
type Position = PositionLiee<PositionSchema>;

export const MurSchema = z
	.object({
		reference,
		description,
		composants: z.array(Composant),
		doublage: Doublage.nullable(),
		enduit_isolant: z
			.boolean()
			.nullable()
			.meta({ title: "Présence d'un enduit isolant" }),
		inertie: Inertie.nullable(),
		annee_construction: annee
			.nullable()
			.meta({ title: "Année de construction" }),
		annee_renovation: annee.nullable().meta({ title: "Année de rénovation" }),
		u0: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique nu connu et justifié",
			unit: "W/m².K",
		}),
		u: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique connu et justifié",
			unit: "W/m².K",
		}),
		position: PositionSchema.meta({ title: "Position" }),
		isolation: IsolationSchema.meta({ title: "Isolation" }),
	})
	.meta({ title: "Mur" });

export type MurSchema = z.infer<typeof MurSchema>;

export type Mur = Override<MurSchema, { position: Position }>;

/**
 * Règles :
 * - L'année de construction doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année de rénovation doit être supérieure ou égale à l'année de construction du mur
 * - L'année d'installation de l'isolation doit être supérieure ou égale à l'année de construction du bâtiment et du mur
 * - L'année d'installation de l'isolation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 *
 * @throws {ParseError}
 */
export const parseMur = (val: MurSchema, ctx: ParoiContext): Mur => {
	const { annee_construction, annee_etablissement, issues, path } = ctx;

	if (val.annee_construction !== null) {
		if (val.annee_construction < annee_construction) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "annee_construction"],
				message:
					"L'année de construction doit être supérieure ou égale à l'année de construction du bâtiment",
			});
		}
		if (val.annee_construction > annee_etablissement) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "annee_construction"],
				message:
					"L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic",
			});
		}
	}

	if (
		val.annee_construction !== null &&
		val.annee_renovation !== null &&
		val.annee_renovation < val.annee_construction
	) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "annee_renovation"],
			message:
				"L'année de rénovation doit être supérieure ou égale à l'année de construction du mur",
		});
	}

	if (
		val.isolation.etat &&
		val.isolation.type &&
		val.isolation.annee_installation !== null
	) {
		// Borne basse : la plus récente des années de construction (bâtiment, paroi)
		const annee_min = Math.max(
			annee_construction,
			val.annee_construction ?? annee_construction,
		);
		if (val.isolation.annee_installation < annee_min) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "isolation", "annee_installation"],
				message: `L'année d'installation de l'isolation doit être supérieure ou égale à l'année de construction (${annee_min})`,
			});
		}
		if (val.isolation.annee_installation > annee_etablissement) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "isolation", "annee_installation"],
				message:
					"L'année d'installation de l'isolation doit être inférieure ou égale à l'année d'établissement du diagnostic",
			});
		}
	}

	return {
		...val,
		position: parsePosition(val.position, {
			...ctx,
			path: [...path, "position"],
		}),
	};
};
