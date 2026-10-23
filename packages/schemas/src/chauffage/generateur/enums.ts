import * as z from "zod";
import { Energie } from "../../common/enums.js";

export const Type = z.enum({
	chaudiere: "chaudiere",
	convecteur_bi_jonction: "convecteur_bi_jonction",
	convecteur_electrique: "convecteur_electrique",
	panneau_rayonnant_electrique: "panneau_rayonnant_electrique",
	plafond_rayonnant_electrique: "plafond_rayonnant_electrique",
	plancher_rayonnant_electrique: "plancher_rayonnant_electrique",
	radiateur_electrique: "radiateur_electrique",
	radiateur_electrique_accumulation: "radiateur_electrique_accumulation",
	generateur_air_chaud: "generateur_air_chaud",
	pac_air_air: "pac_air_air",
	pac_air_eau: "pac_air_eau",
	pac_eau_eau: "pac_eau_eau",
	pac_eau_glycolee_eau: "pac_eau_glycolee_eau",
	pac_geothermique: "pac_geothermique",
	cuisiniere: "cuisiniere",
	foyer_ferme: "foyer_ferme",
	insert: "insert",
	poele: "poele",
	poele_bouilleur: "poele_bouilleur",
	radiateur_gaz: "radiateur_gaz",
	reseau_chaleur: "reseau_chaleur",
});

export type Type = z.infer<typeof Type>;

export const Label = z.enum({
	flamme_verte: "flamme_verte",
	nf_performance: "nf_performance",
});

export type Label = z.infer<typeof Label>;

export const ModeCombustion = z.enum({
	standard: "standard",
	basse_temperature: "basse_temperature",
	condensation: "condensation",
});

export type ModeCombustion = z.infer<typeof ModeCombustion>;

export const Cascade = z.union([z.literal(0), z.literal(1), z.literal(2)]);

export type Cascade = z.infer<typeof Cascade>;

export const EnergieChauffage = Energie.extract([
	Energie.enum.electricite,
	Energie.enum.gaz_naturel,
	Energie.enum.gpl,
	Energie.enum.fioul,
	Energie.enum.charbon,
	Energie.enum.bois_buche,
	Energie.enum.bois_plaquette,
	Energie.enum.bois_granule,
	Energie.enum.reseau_chaleur,
]);

export type EnergieChauffage = z.infer<typeof EnergieChauffage>;

export const Bienergie = Energie.extract([
	Energie.enum.gaz_naturel,
	Energie.enum.gpl,
	Energie.enum.fioul,
	Energie.enum.bois_buche,
	Energie.enum.bois_plaquette,
	Energie.enum.bois_granule,
]);

export type Bienergie = z.infer<typeof Bienergie>;
