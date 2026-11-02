import * as z from "zod";
import { type Override, reference, description, annee } from "../utils.js";
import { addIssue, ISSUE_CODES } from "../issues.js";
import {
	Mitoyennete,
	Inertie,
	IsolationSchema,
	PositionLocalNonChauffeSchema,
	PositionAutresSchema,
	type PositionLiee,
	type ParoiContext,
	parsePosition,
} from "./enveloppe.paroi.js";

export const TypePlancherBas = z.enum({
	plancher_avec_ou_sans_remplissage: "plancher_avec_ou_sans_remplissage",
	plancher_entre_solives_metalliques: "plancher_entre_solives_metalliques",
	plancher_entre_solives_bois: "plancher_entre_solives_bois",
	plancher_bois_sur_solives_metalliques:
		"plancher_bois_sur_solives_metalliques",
	bardeaux_et_remplissage: "bardeaux_et_remplissage",
	voutains_sur_solives_metalliques: "voutains_sur_solives_metalliques",
	voutains_briques_ou_moellons: "voutains_briques_ou_moellons",
	dalle_beton: "dalle_beton",
	plancher_bois_sur_solives_bois: "plancher_bois_sur_solives_bois",
	plancher_lourd_type_entrevous_terre_cuite_ou_poutrelles_beton:
		"plancher_lourd_type_entrevous_terre_cuite_ou_poutrelles_beton",
	plancher_entrevous_isolant: "plancher_entrevous_isolant",
});

export type TypePlancherBas = z.infer<typeof TypePlancherBas>;

const _PositionSchema = z.object({
	surface: z.number().positive(),
});

const PositionTerrePleinSchema = PositionAutresSchema.extend({
	..._PositionSchema.shape,
	mitoyennete: Mitoyennete.extract([
		Mitoyennete.enum.vide_sanitaire,
		Mitoyennete.enum.terre_plein,
		Mitoyennete.enum.sous_sol_non_chauffe,
	]),
	surface_ue: z
		.number()
		.positive()
		.meta({ title: "Surface du terre plein", unit: "m²" }),
	perimetre_ue: z
		.number()
		.positive()
		.meta({ title: "Périmètre du terre plein", unit: "m" }),
});

const PositionSchema = z.discriminatedUnion("mitoyennete", [
	PositionTerrePleinSchema,
	PositionLocalNonChauffeSchema.extend(_PositionSchema.shape),
	PositionAutresSchema.extend({
		..._PositionSchema.shape,
		mitoyennete: Mitoyennete.exclude([
			Mitoyennete.enum.vide_sanitaire,
			Mitoyennete.enum.terre_plein,
			Mitoyennete.enum.sous_sol_non_chauffe,
			Mitoyennete.enum.local_non_chauffe,
		]),
	}),
]);

type PositionSchema = z.infer<typeof PositionSchema>;
type Position = PositionLiee<PositionSchema>;

export const PlancherBasSchema = z
	.object({
		reference,
		description,
		type: TypePlancherBas.nullable(),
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
	.meta({ title: "Plancher bas" });

type PlancherBasSchema = z.infer<typeof PlancherBasSchema>;

export type PlancherBas = Override<PlancherBasSchema, { position: Position }>;

/**
 * Règles :
 * - L'année de construction doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année de rénovation doit être supérieure ou égale à l'année de construction du plancher bas
 * - L'année d'installation de l'isolation doit être supérieure ou égale à l'année de construction du bâtiment et du plancher bas
 * - L'année d'installation de l'isolation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 *
 * @throws {ParseError}
 */
export const parsePlancherBas = (
	val: PlancherBasSchema,
	ctx: ParoiContext,
): PlancherBas => {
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
				"L'année de rénovation doit être supérieure ou égale à l'année de construction du plancher bas",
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
