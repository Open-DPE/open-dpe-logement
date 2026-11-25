import * as z from "zod";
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

const IsolationAbsenteDto = z.object({
	etat: z.literal(false).meta({ title: "État de l'isolation" }),
});

export type IsolationAbsenteDto = z.infer<typeof IsolationAbsenteDto>;
export type IsolationAbsente = IsolationAbsenteDto;

const IsolationInconnueDto = z.object({
	etat: z.null().meta({ title: "État de l'isolation" }),
});

export type IsolationInconnueDto = z.infer<typeof IsolationInconnueDto>;
export type IsolationInconnue = IsolationInconnueDto;

const IsolationConnueDto = z.object({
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

export type IsolationConnueDto = z.infer<typeof IsolationConnueDto>;
export type IsolationConnue = IsolationConnueDto;

export const IsolationDto = z.discriminatedUnion("etat", [
	IsolationAbsenteDto,
	IsolationInconnueDto,
	IsolationConnueDto,
]);

export type IsolationDto = z.infer<typeof IsolationDto>;
export type Isolation = IsolationDto;

export const PositionLocalNonChauffeDto = z.object({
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

export type PositionLocalNonChauffeDto = z.infer<
	typeof PositionLocalNonChauffeDto
>;

export const PositionAutresDto = z.object({
	mitoyennete: z
		.enum(Mitoyennete)
		.exclude([Mitoyennete.local_non_chauffe])
		.meta({
			title: "Mitoyenneté",
		}),
	reference_local_non_chauffe: z.null(),
});

export type PositionAutresDto = z.infer<typeof PositionAutresDto>;
export type PositionDto = PositionLocalNonChauffeDto | PositionAutresDto;

export type PositionLiee<P extends PositionDto> = P extends {
	reference_local_non_chauffe: string;
}
	? P & { local_non_chauffe: LocalNonChauffe }
	: P & { local_non_chauffe: null };
