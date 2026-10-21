import * as z from "zod";
import { id, non_applicable, Consommation } from "../../common/types.js";
import { Type, Bienergie, EnergieEcs, ModeCombustion, Label } from "./enums.js";

export const Position = z.object({
	generateur_collectif: z.boolean(),
	generateur_multi_batiment: z.boolean(),
	position_volume_chauffe: z.boolean(),
	generateur_mixte_id: id.nullable(),
	reseau_chaleur_id: z.string().nullable(),
});

export const Signaletique = z.object({
	pn: z.number().positive().nullable(),
	cop: z.number().positive().nullable(),
	volume_stockage: z.number().gte(0).nullable(),
	ballon_vertical: z.boolean().nullable(),
	label: Label.nullable(),
	mode_combustion: ModeCombustion.nullable(),
	ventouse: z.boolean().nullable(),
	pveilleuse: z.number().nullable(),
	qp0: z.number().positive().nullable(),
	rpn: z.number().positive().nullable(),
});

export const GenerateurBase = z.object({
	id,
	description: z.string(),
	type: Type.nullable(),
	energie: EnergieEcs.nullable(),
	bienergie: Bienergie.nullable(),
	annee_installation: z.number().int().nullable(),
	position: Position,
	signaletique: Signaletique,
});

export const ChaudiereBase = GenerateurBase.extend({
	type: Type.extract([Type.enum.chaudiere]),
	energie: EnergieEcs.exclude([EnergieEcs.enum.reseau_chaleur]),
	bienergie: non_applicable,
	position: GenerateurBase.shape.position.extend({
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: GenerateurBase.shape.signaletique.extend({
		cop: non_applicable,
		ballon_vertical: non_applicable,
		label: non_applicable,
	}),
});

export const ChaudiereCombustion = ChaudiereBase.extend({
	energie: EnergieEcs.exclude([
		EnergieEcs.enum.electricite,
		EnergieEcs.enum.reseau_chaleur,
	]),
});

export const ChaudiereElectrique = ChaudiereBase.extend({
	energie: EnergieEcs.extract([EnergieEcs.enum.electricite]),
	signaletique: GenerateurBase.shape.signaletique.extend({
		mode_combustion: non_applicable,
		ventouse: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
	}),
});

export const Chaudiere = z.union([ChaudiereCombustion, ChaudiereElectrique]);

export const ChauffeEauBase = GenerateurBase.extend({
	type: Type.extract([
		Type.enum.chauffe_eau,
		Type.enum.cet_air_ambiant,
		Type.enum.cet_air_exterieur,
		Type.enum.cet_air_extrait,
	]),
	energie: EnergieEcs.extract([
		EnergieEcs.enum.electricite,
		EnergieEcs.enum.gaz_naturel,
		EnergieEcs.enum.gpl,
	]),
	bienergie: non_applicable,
	position: GenerateurBase.shape.position.extend({
		generateur_collectif: z.literal(false),
		generateur_multi_batiment: z.literal(false),
		generateur_mixte_id: non_applicable,
		reseau_chaleur_id: non_applicable,
	}),
});

export const ChauffeEauGaz = ChauffeEauBase.extend({
	type: Type.extract([Type.enum.chauffe_eau]),
	energie: EnergieEcs.extract([
		EnergieEcs.enum.gaz_naturel,
		EnergieEcs.enum.gpl,
	]),
	signaletique: ChauffeEauBase.shape.signaletique.extend({
		cop: non_applicable,
		label: non_applicable,
		ballon_vertical: non_applicable,
		mode_combustion: ModeCombustion.exclude([
			ModeCombustion.enum.basse_temperature,
		]).nullable(),
	}),
});

export const ChauffeEauElectrique = ChauffeEauBase.extend({
	type: Type.extract([Type.enum.chauffe_eau]),
	energie: EnergieEcs.extract([EnergieEcs.enum.electricite]),
	signaletique: ChauffeEauBase.shape.signaletique.extend({
		cop: non_applicable,
		mode_combustion: non_applicable,
		ventouse: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
	}),
});

export const ChauffeEauThermodynamique = ChauffeEauBase.extend({
	type: Type.extract([
		Type.enum.cet_air_ambiant,
		Type.enum.cet_air_exterieur,
		Type.enum.cet_air_extrait,
	]),
	energie: EnergieEcs.extract([EnergieEcs.enum.electricite]),
	signaletique: ChauffeEauBase.shape.signaletique.extend({
		label: non_applicable,
		ballon_vertical: non_applicable,
		mode_combustion: non_applicable,
		ventouse: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
	}),
});

export const ChauffeEau = z.union([
	ChauffeEauElectrique,
	ChauffeEauGaz,
	ChauffeEauThermodynamique,
]);

export const PoeleBouilleur = GenerateurBase.extend({
	type: Type.extract([Type.enum.poele_bouilleur]),
	energie: EnergieEcs.extract([
		EnergieEcs.enum.bois_buche,
		EnergieEcs.enum.bois_plaquette,
		EnergieEcs.enum.bois_granule,
	]),
	bienergie: non_applicable,
	position: GenerateurBase.shape.position.extend({
		generateur_collectif: z.literal(false),
		generateur_multi_batiment: z.literal(false),
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: GenerateurBase.shape.signaletique.extend({
		cop: non_applicable,
		label: non_applicable,
		ballon_vertical: non_applicable,
	}),
});

export const PacBase = GenerateurBase.extend({
	type: Type.extract([
		Type.enum.pac_air_eau,
		Type.enum.pac_eau_eau,
		Type.enum.pac_eau_glycolee_eau,
		Type.enum.pac_geothermique,
	]),
	energie: EnergieEcs.extract([EnergieEcs.enum.electricite]),
	position: GenerateurBase.shape.position.extend({
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: GenerateurBase.shape.signaletique.extend({
		ballon_vertical: non_applicable,
		label: non_applicable,
	}),
});

export const PacSimple = PacBase.extend({
	bienergie: non_applicable,
	signaletique: GenerateurBase.shape.signaletique.extend({
		mode_combustion: non_applicable,
		ventouse: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
	}),
});

export const PacHybride = PacBase.extend({
	bienergie: Bienergie,
});

export const Pac = z.union([PacSimple, PacHybride]);

export const ReseauChaleur = GenerateurBase.extend({
	type: Type.extract([Type.enum.reseau_chaleur]),
	energie: EnergieEcs.extract([EnergieEcs.enum.reseau_chaleur]),
	bienergie: non_applicable,
	position: Position.extend({
		generateur_collectif: z.literal(true),
		generateur_multi_batiment: z.literal(true),
		position_volume_chauffe: z.literal(false),
		generateur_mixte_id: non_applicable,
	}),
	signaletique: Signaletique.extend({
		volume_stockage: non_applicable,
		pn: non_applicable,
		cop: non_applicable,
		ballon_vertical: non_applicable,
		label: non_applicable,
		mode_combustion: non_applicable,
		ventouse: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
	}),
});

export const GenerateurCollectifInconnu = GenerateurBase.extend({
	type: z.literal(null),
	energie: z.literal(null),
	bienergie: z.literal(null),
	position: Position.extend({
		generateur_collectif: z.literal(true),
		position_volume_chauffe: z.literal(false),
		generateur_mixte_id: non_applicable,
		reseau_chaleur_id: non_applicable,
	}),
	signaletique: Signaletique.extend({
		volume_stockage: non_applicable,
		pn: non_applicable,
		cop: non_applicable,
		ballon_vertical: non_applicable,
		label: non_applicable,
		mode_combustion: non_applicable,
		ventouse: non_applicable,
		pveilleuse: non_applicable,
		qp0: non_applicable,
		rpn: non_applicable,
	}),
});

export const Generateur = z.union([
	Chaudiere,
	ChauffeEau,
	PoeleBouilleur,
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
			pecs: z.number(),
			vs: z.number(),
			paux: z.number(),
			cop: z.number().nullable(),
			rpn: z.number().nullable(),
			qp0: z.number().nullable(),
			pveilleuse: z.number().nullable(),
			qgw: z.number(),
			qgw_rec: z.number(),
			qgen: z.number(),
			qgen_rec: z.number(),
			cr: z.number(),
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
export type ChauffeEau = z.infer<typeof ChauffeEau>;
export type ChauffeEauBase = z.infer<typeof ChauffeEauBase>;
export type ChauffeEauGaz = z.infer<typeof ChauffeEauGaz>;
export type ChauffeEauElectrique = z.infer<typeof ChauffeEauElectrique>;
export type ChauffeEauThermodynamique = z.infer<
	typeof ChauffeEauThermodynamique
>;
export type PoeleBouilleur = z.infer<typeof PoeleBouilleur>;
export type Pac = z.infer<typeof Pac>;
export type PacBase = z.infer<typeof PacBase>;
export type PacSimple = z.infer<typeof PacSimple>;
export type PacHybride = z.infer<typeof PacHybride>;
export type ReseauChaleur = z.infer<typeof ReseauChaleur>;
export type GenerateurCollectifInconnu = z.infer<
	typeof GenerateurCollectifInconnu
>;
