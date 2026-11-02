import * as z from "zod";
import { type Override, reference, description, annee } from "../utils.js";
import { addIssue, ISSUE_CODES } from "../issues.js";

import {
	MateriauMenuiserie,
	TypeVitrage,
	TypePose,
	PositionLocalNonChauffeSchema,
	PositionAutresSchema,
	type PositionLiee,
	type ParoiContext,
	parsePosition,
} from "./enveloppe.paroi.js";

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	sas: z.boolean().meta({ title: "Présence d'un sas d'entrée" }),
	type_pose: TypePose,
});

const PositionSchema = z.discriminatedUnion("mitoyennete", [
	PositionLocalNonChauffeSchema.extend(_PositionSchema.shape),
	PositionAutresSchema.extend(_PositionSchema.shape),
]);

type PositionSchema = z.infer<typeof PositionSchema>;
type Position = PositionLiee<PositionSchema>;

const MenuiserieSchema = z.object({
	largeur_dormant: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Largeur du dormant", unit: "mm" }),
	retour_isolation: z
		.boolean()
		.nullable()
		.meta({ title: "Présence d'un retour d'isolation" }),
	joint: z.boolean().nullable().meta({ title: "Présence de joint" }),
});

const VitrageSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	type: TypeVitrage.extract([
		TypeVitrage.enum.simple_vitrage,
		TypeVitrage.enum.double_vitrage,
		TypeVitrage.enum.triple_vitrage,
	]).nullable(),
});

export const PorteSchema = z
	.object({
		reference,
		description,
		isolation: z.boolean().nullable().meta({ title: "Isolation" }),
		materiau: MateriauMenuiserie.extract([
			MateriauMenuiserie.enum.pvc,
			MateriauMenuiserie.enum.bois,
			MateriauMenuiserie.enum.metal,
		]).nullable(),
		annee_installation: annee
			.nullable()
			.meta({ title: "Année d'installation" }),
		u: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique connu et justifié",
			unit: "W/m².K",
		}),
		position: PositionSchema.meta({ title: "Position" }),
		menuiserie: MenuiserieSchema.meta({ title: "Menuiserie" }),
		vitrage: VitrageSchema.nullable().meta({ title: "Vitrage" }),
	})
	.meta({ title: "Porte" });

type PorteSchema = z.infer<typeof PorteSchema>;

export type Porte = Override<PorteSchema, { position: Position }>;

/**
 * Règles :
 * - L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 *
 * @throws {ParseError}
 */
export const parsePorte = (val: PorteSchema, ctx: ParoiContext): Porte => {
	const { annee_construction, annee_etablissement, issues, path } = ctx;

	if (val.annee_installation !== null) {
		if (val.annee_installation < annee_construction) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "annee_installation"],
				message:
					"L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment",
			});
		}
		if (val.annee_installation > annee_etablissement) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "annee_installation"],
				message:
					"L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic",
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
