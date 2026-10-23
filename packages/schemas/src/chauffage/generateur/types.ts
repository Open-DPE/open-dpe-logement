import * as z from "zod";
import { id, non_applicable, Consommation } from "../../common/types.js";

import {
	Type,
	Bienergie,
	EnergieChauffage,
	ModeCombustion,
	Label,
} from "./enums.js";

export const Position = z.object({
	generateur_collectif: z.boolean(),
	generateur_multi_batiment: z.boolean(),
	position_volume_chauffe: z.boolean(),
	generateur_mixte_id: id.nullable(),
	reseau_chaleur_id: z.string().nullable(),
});

export const Signaletique = z.object({
	pn: z.number().positive().nullable(),
	chaudiere_murale: z.boolean().nullable(),
	label: Label.nullable(),
	scop: z.number().positive().nullable(),
	mode_combustion: ModeCombustion.nullable(),
	ventouse: z.boolean().nullable(),
	regulation: z.boolean().nullable(),
	pveilleuse: z.number().nullable(),
	qp0: z.number().positive().nullable(),
	rpn: z.number().positive().nullable(),
	rpint: z.number().positive().nullable(),
	tfonc30: z.number().positive().nullable(),
	tfonc100: z.number().positive().nullable(),
});

export const GenerateurBase = z.object({
	id,
	description: z.string(),
	annee_installation: z.number().int().nullable(),
	type: Type.nullable(),
	energie: EnergieChauffage.nullable(),
	bienergie: Bienergie.nullable(),
	position: Position,
	signaletique: Signaletique,
});

export const ChaudiereBase = GenerateurBase.extend({
	type: Type.extract([Type.enum.chaudiere]),
	energie: EnergieChauffage.exclude([EnergieChauffage.enum.reseau_chaleur]),
	bienergie: non_applicable,
	position: GenerateurBase.shape.position.extend({
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: Signaletique.extend({
		label: non_applicable,
		scop: non_applicable,
		chaudiere_murale: z.boolean(),
	}),
});

export const ChaudiereCombustion = ChaudiereBase.extend({
	energie: EnergieChauffage.exclude([
		EnergieChauffage.enum.reseau_chaleur,
		EnergieChauffage.enum.electricite,
	]),
});

export const ChaudiereElectrique = ChaudiereBase.extend({
	energie: EnergieChauffage.extract([EnergieChauffage.enum.electricite]),
	signaletique: ChaudiereBase.shape.signaletique.extend({
		mode_combustion: non_applicable,
		ventouse: non_applicable,
		regulation: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
		rpint: non_applicable,
		tfonc30: non_applicable,
		tfonc100: non_applicable,
	}),
});

export const Chaudiere = z.union([ChaudiereCombustion, ChaudiereElectrique]);

export const PoeleBouilleur = GenerateurBase.extend({
	type: Type.extract([Type.enum.poele_bouilleur]),
	energie: EnergieChauffage.extract([
		EnergieChauffage.enum.bois_buche,
		EnergieChauffage.enum.bois_plaquette,
		EnergieChauffage.enum.bois_granule,
	]),
	bienergie: non_applicable,
	position: GenerateurBase.shape.position.extend({
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: Signaletique.extend({
		label: non_applicable,
		scop: non_applicable,
		chaudiere_murale: non_applicable,
	}),
});

export const PoeleOuInsert = GenerateurBase.extend({
	type: Type.extract([
		Type.enum.cuisiniere,
		Type.enum.foyer_ferme,
		Type.enum.insert,
		Type.enum.poele,
	]),
	energie: EnergieChauffage.exclude([
		EnergieChauffage.enum.electricite,
		EnergieChauffage.enum.reseau_chaleur,
	]),
	position: GenerateurBase.shape.position.extend({
		generateur_collectif: z.literal(false),
		generateur_multi_batiment: z.literal(false),
		position_volume_chauffe: z.literal(true),
		generateur_mixte_id: non_applicable,
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: GenerateurBase.shape.signaletique.extend({
		label: Label.extract([Label.enum.flamme_verte]).nullable(),
		chaudiere_murale: non_applicable,
		scop: non_applicable,
		mode_combustion: non_applicable,
		regulation: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
		rpint: non_applicable,
		tfonc30: non_applicable,
		tfonc100: non_applicable,
	}),
});

export const GenerateurAirChaudBase = GenerateurBase.extend({
	type: Type.extract([Type.enum.generateur_air_chaud]),
	energie: EnergieChauffage.exclude([EnergieChauffage.enum.reseau_chaleur]),
	bienergie: non_applicable,
	position: GenerateurBase.shape.position.extend({
		reseau_chaleur_id: non_applicable,
		generateur_mixte_id: non_applicable,
	}),
	signaletique: Signaletique.extend({
		label: non_applicable,
		scop: non_applicable,
		chaudiere_murale: non_applicable,
		tfonc30: non_applicable,
		tfonc100: non_applicable,
	}),
});

export const GenerateurAirChaudCombustion = GenerateurAirChaudBase.extend({
	energie: EnergieChauffage.exclude([
		EnergieChauffage.enum.reseau_chaleur,
		EnergieChauffage.enum.electricite,
	]),
});

export const GenerateurAirChaudElectrique = GenerateurAirChaudBase.extend({
	energie: EnergieChauffage.extract([EnergieChauffage.enum.electricite]),
	signaletique: GenerateurAirChaudBase.shape.signaletique.extend({
		mode_combustion: non_applicable,
		regulation: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
		rpint: non_applicable,
	}),
});

export const GenerateurAirChaud = z.union([
	GenerateurAirChaudCombustion,
	GenerateurAirChaudElectrique,
]);

export const RadiateurGaz = GenerateurBase.extend({
	type: Type.extract([Type.enum.radiateur_gaz]),
	energie: EnergieChauffage.extract([
		EnergieChauffage.enum.gaz_naturel,
		EnergieChauffage.enum.gpl,
	]),
	bienergie: non_applicable,
	position: GenerateurBase.shape.position.extend({
		generateur_collectif: z.literal(false),
		generateur_multi_batiment: z.literal(false),
		position_volume_chauffe: z.literal(true),
		generateur_mixte_id: non_applicable,
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: GenerateurBase.shape.signaletique.extend({
		label: Label.extract([Label.enum.flamme_verte]).nullable(),
		chaudiere_murale: non_applicable,
		scop: non_applicable,
		mode_combustion: non_applicable,
		regulation: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
		rpint: non_applicable,
		tfonc30: non_applicable,
		tfonc100: non_applicable,
	}),
});

export const EmetteurElectrique = GenerateurBase.extend({
	type: Type.extract([
		Type.enum.convecteur_bi_jonction,
		Type.enum.convecteur_electrique,
		Type.enum.panneau_rayonnant_electrique,
		Type.enum.plafond_rayonnant_electrique,
		Type.enum.plancher_rayonnant_electrique,
		Type.enum.radiateur_electrique,
		Type.enum.radiateur_electrique_accumulation,
	]),
	energie: EnergieChauffage.extract([EnergieChauffage.enum.electricite]),
	bienergie: non_applicable,
	position: GenerateurBase.shape.position.extend({
		generateur_collectif: z.literal(false),
		generateur_multi_batiment: z.literal(false),
		position_volume_chauffe: z.literal(true),
		generateur_mixte_id: non_applicable,
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: GenerateurBase.shape.signaletique.extend({
		label: Label.extract([Label.enum.nf_performance]).nullable(),
		chaudiere_murale: non_applicable,
		scop: non_applicable,
		mode_combustion: non_applicable,
		regulation: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
		rpint: non_applicable,
		tfonc30: non_applicable,
		tfonc100: non_applicable,
	}),
});

export const PacBase = GenerateurBase.extend({
	type: Type.extract([
		Type.enum.pac_air_air,
		Type.enum.pac_air_eau,
		Type.enum.pac_eau_eau,
		Type.enum.pac_eau_glycolee_eau,
		Type.enum.pac_geothermique,
	]),
	energie: EnergieChauffage.extract([EnergieChauffage.enum.electricite]),
	bienergie: Bienergie.nullable(),
	position: GenerateurBase.shape.position.extend({
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: GenerateurBase.shape.signaletique.extend({
		label: non_applicable,
	}),
});

export const PacAirAir = PacBase.extend({
	type: Type.extract([Type.enum.pac_air_air]),
	energie: EnergieChauffage.extract([EnergieChauffage.enum.electricite]),
	bienergie: non_applicable,
	position: GenerateurBase.shape.position.extend({
		generateur_mixte_id: non_applicable,
	}),
	signaletique: GenerateurBase.shape.signaletique.extend({
		chaudiere_murale: non_applicable,
		mode_combustion: non_applicable,
		regulation: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
		rpint: non_applicable,
		tfonc30: non_applicable,
		tfonc100: non_applicable,
	}),
});

export const PacClassique = PacBase.extend({
	type: Type.exclude([Type.enum.pac_air_air]),
	energie: EnergieChauffage.extract([EnergieChauffage.enum.electricite]),
	bienergie: non_applicable,
	signaletique: GenerateurBase.shape.signaletique.extend({
		chaudiere_murale: non_applicable,
		mode_combustion: non_applicable,
		regulation: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
		rpint: non_applicable,
		tfonc30: non_applicable,
		tfonc100: non_applicable,
	}),
});

export const PacHybride = PacBase.extend({
	type: Type.exclude([Type.enum.pac_air_air]),
	energie: EnergieChauffage.extract([EnergieChauffage.enum.electricite]),
	bienergie: Bienergie,
});

export const Pac = z.union([PacClassique, PacHybride, PacAirAir]);

export const ReseauChaleur = GenerateurBase.extend({
	type: Type.extract([Type.enum.reseau_chaleur]),
	energie: EnergieChauffage.extract([EnergieChauffage.enum.reseau_chaleur]),
	bienergie: non_applicable,
	position: Position.extend({
		generateur_collectif: z.literal(true),
		generateur_multi_batiment: z.literal(true),
		position_volume_chauffe: z.literal(false),
		generateur_mixte_id: non_applicable,
	}),
	signaletique: Signaletique.extend({
		pn: non_applicable,
		chaudiere_murale: non_applicable,
		label: non_applicable,
		scop: non_applicable,
		mode_combustion: non_applicable,
		regulation: non_applicable,
		ventouse: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
		rpint: non_applicable,
		tfonc30: non_applicable,
		tfonc100: non_applicable,
	}),
});

export const GenerateurCollectifInconnu = GenerateurBase.extend({
	type: z.literal(null),
	energie: z.literal(null),
	bienergie: non_applicable,
	position: Position.extend({
		generateur_collectif: z.literal(true),
		position_volume_chauffe: z.literal(false),
		generateur_mixte_id: non_applicable,
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: Signaletique.extend({
		pn: non_applicable,
		chaudiere_murale: non_applicable,
		label: non_applicable,
		scop: non_applicable,
		mode_combustion: non_applicable,
		regulation: non_applicable,
		ventouse: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
		rpint: non_applicable,
		tfonc30: non_applicable,
		tfonc100: non_applicable,
	}),
});

export const Generateur = z.union([
	Chaudiere,
	PoeleBouilleur,
	PoeleOuInsert,
	GenerateurAirChaud,
	RadiateurGaz,
	EmetteurElectrique,
	Pac,
	ReseauChaleur,
	GenerateurCollectifInconnu,
]);

export const GenerateurPerformance = z.intersection(
	Generateur,
	z.object({
		data: z.object({
			consommations: z.array(Consommation),
			pn: z.number(),
			pdim: z.number(),
			pch: z.number(),
			paux: z.number(),
			rpn: z.number().nullable(),
			rpint: z.number().nullable(),
			qp0: z.number().nullable(),
			qp30: z.number().nullable(),
			qp50: z.number().nullable(),
			qp100: z.number().nullable(),
			pveilleuse: z.number().nullable(),
			tfonc30: z.number().nullable(),
			tfonc100: z.number().nullable(),
			scop: z.number().nullable(),
			qgen_rec: z.number(),
			qgen: z.number(),
			cper: z.number(),
		}),
	}),
);

export type Generateur = z.infer<typeof Generateur>;
export type GenerateurPerformance = z.infer<typeof GenerateurPerformance>;
export type Position = z.infer<typeof Position>;
export type Signaletique = z.infer<typeof Signaletique>;
export type GenerateurBase = z.infer<typeof GenerateurBase>;
export type Chaudiere = z.infer<typeof Chaudiere>;
export type ChaudiereBase = z.infer<typeof ChaudiereBase>;
export type ChaudiereCombustion = z.infer<typeof ChaudiereCombustion>;
export type ChaudiereElectrique = z.infer<typeof ChaudiereElectrique>;
export type PoeleBouilleur = z.infer<typeof PoeleBouilleur>;
export type PoeleOuInsert = z.infer<typeof PoeleOuInsert>;
export type GenerateurAirChaudBase = z.infer<typeof GenerateurAirChaudBase>;
export type GenerateurAirChaud = z.infer<typeof GenerateurAirChaud>;
export type GenerateurAirChaudCombustion = z.infer<
	typeof GenerateurAirChaudCombustion
>;
export type GenerateurAirChaudElectrique = z.infer<
	typeof GenerateurAirChaudElectrique
>;
export type RadiateurGaz = z.infer<typeof RadiateurGaz>;
export type EmetteurElectrique = z.infer<typeof EmetteurElectrique>;
export type Pac = z.infer<typeof Pac>;
export type PacBase = z.infer<typeof PacBase>;
export type PacAirAir = z.infer<typeof PacAirAir>;
export type PacClassique = z.infer<typeof PacClassique>;
export type PacHybride = z.infer<typeof PacHybride>;
export type ReseauChaleur = z.infer<typeof ReseauChaleur>;
export type GenerateurCollectifInconnu = z.infer<
	typeof GenerateurCollectifInconnu
>;
