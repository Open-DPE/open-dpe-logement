import * as z from "zod";
import type { Context } from "../parser.js";
import { type EnumValues, type Override, parseSchema } from "../utils.js";
import { reference, description, annee } from "../common/common.js";
import {
	checkParoiOpaque,
	parseParoiOpaque,
	parsePosition,
} from "./enveloppe.paroi.js";

import {
	Inertie,
	IsolationDto,
	PositionLocalNonChauffeDto,
	PositionAutresDto,
	TypeParoi,
	type PositionLiee,
} from "./enveloppe.paroi.common.js";

export const Materiau = {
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
} as const;

export type Materiau = EnumValues<typeof Materiau>;

export const Doublage = {
	sans_doublage: "sans_doublage",
	indetermine: "indetermine",
	lame_air_inferieur_15mm: "lame_air_inferieur_15mm",
	lame_air_superieur_15mm: "lame_air_superieur_15mm",
	materiaux_connu: "materiaux_connu",
} as const;

export type Doublage = EnumValues<typeof Doublage>;

const ComposantDto = z.object({
	materiau: z.enum(Materiau).meta({ title: "Matériau" }),
	epaisseur: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Épaisseur", unit: "cm" }),
	materiau_ancien: z.boolean().meta({ title: "Matériau ancien" }),
	u0: z.number().positive().nullable().meta({
		title: "Coefficient de transmission thermique nu connu et justifié",
		unit: "W/m².K",
	}),
});

export type ComposantDto = z.infer<typeof ComposantDto>;
export type Composant = ComposantDto;

const PositionBaseDto = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
});

export const PositionDto = z.discriminatedUnion("mitoyennete", [
	PositionLocalNonChauffeDto.extend(PositionBaseDto.shape),
	PositionAutresDto.extend(PositionBaseDto.shape),
]);

export type PositionDto = z.infer<typeof PositionDto>;
export type Position = PositionLiee<PositionDto>;

export const MurDto = z
	.object({
		reference,
		description,
		composants: z.array(ComposantDto),
		doublage: z.enum(Doublage).nullable().meta({ title: "Doublage" }),
		enduit_isolant: z
			.boolean()
			.nullable()
			.meta({ title: "Présence d'un enduit isolant" }),
		inertie: z.enum(Inertie).nullable().meta({ title: "Inertie" }),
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
		position: PositionDto.meta({ title: "Position" }),
		isolation: IsolationDto.meta({ title: "Isolation" }),
	})
	.superRefine(checkParoiOpaque)
	.meta({ title: "Mur" });

export type MurDto = z.infer<typeof MurDto>;

export type Mur = Override<MurDto, { position: Position }> & {
	_kind: typeof TypeParoi.mur;
};

export const parseMur = (val: MurDto, ctx: Context): Mur => {
	parseParoiOpaque(val, ctx);

	return {
		...val,
		_kind: TypeParoi.mur,
		position: parsePosition(val.position, {
			...ctx,
			path: [...ctx.path, "position"],
		}),
	};
};

/**
 * Valide un mur, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseMurDto = (val: unknown): MurDto => parseSchema(val, MurDto);
