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

export const ConfigurationPlancherHaut = z
	.enum({
		plancher: "plancher",
		rampants: "rampants",
		terrasse: "terrasse",
	})
	.meta({ title: "Configuration" });

export type ConfigurationPlancherHaut = z.infer<
	typeof ConfigurationPlancherHaut
>;

export const TypePlancherHaut = z
	.enum({
		plafond_avec_ou_sans_remplissage: "plafond_avec_ou_sans_remplissage",
		plafond_entre_solives_metalliques: "plafond_entre_solives_metalliques",
		plafond_entre_solives_bois: "plafond_entre_solives_bois",
		plafond_bois_sur_solives_metalliques:
			"plafond_bois_sur_solives_metalliques",
		plafond_bois_sous_solives_metalliques:
			"plafond_bois_sous_solives_metalliques",
		bardeaux_et_remplissage: "bardeaux_et_remplissage",
		plafond_bois_sur_solives_bois: "plafond_bois_sur_solives_bois",
		plafond_bois_sous_solives_bois: "plafond_bois_sous_solives_bois",
		dalle_beton: "dalle_beton",
		plafond_lourd: "plafond_lourd",
		combles_amenages_sous_rampant: "combles_amenages_sous_rampant",
		toiture_chaume: "toiture_chaume",
		plafond_patre: "plafond_patre",
		bac_acier: "bac_acier",
	})
	.meta({ title: "Type" });

export type TypePlancherHaut = z.infer<typeof TypePlancherHaut>;

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
});

export const PositionSchema = z.discriminatedUnion("mitoyennete", [
	PositionLocalNonChauffeSchema.extend(_PositionSchema.shape),
	PositionAutresSchema.extend(_PositionSchema.shape),
]);

type PositionSchema = z.infer<typeof PositionSchema>;
type Position = PositionLiee<PositionSchema>;

export const PlancherHautSchema = z
	.object({
		reference,
		description,
		configuration: ConfigurationPlancherHaut,
		type: TypePlancherHaut.nullable(),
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
	.meta({ title: "Plancher haut" });

export type PlancherHautSchema = z.infer<typeof PlancherHautSchema>;

export type PlancherHaut = Override<PlancherHautSchema, { position: Position }>;

/**
 * Règles :
 * - L'année de construction doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année de rénovation doit être supérieure ou égale à l'année de construction du plancher haut
 * - L'année d'installation de l'isolation doit être supérieure ou égale à l'année de construction du bâtiment et du plancher haut
 * - L'année d'installation de l'isolation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 *
 * @throws {ParseError}
 */
export const parsePlancherHaut = (
	val: PlancherHautSchema,
	ctx: ParoiContext,
): PlancherHaut => {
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
				"L'année de rénovation doit être supérieure ou égale à l'année de construction du plancher haut",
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
