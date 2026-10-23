import { Type, EnergieChauffage } from "./enums.js";

import type {
	Generateur,
	Chaudiere,
	ChaudiereCombustion,
	ChaudiereElectrique,
	PoeleBouilleur,
	PoeleOuInsert,
	GenerateurAirChaud,
	GenerateurAirChaudCombustion,
	GenerateurAirChaudElectrique,
	RadiateurGaz,
	EmetteurElectrique,
	Pac,
	PacAirAir,
	PacClassique,
	PacHybride,
	ReseauChaleur,
	GenerateurCollectifInconnu,
} from "./types.js";

export function isChaudiere(value: Generateur): value is Chaudiere {
	return value.type === Type.enum.chaudiere;
}

export function isChaudiereCombustion(
	value: Generateur,
): value is ChaudiereCombustion {
	return (
		isChaudiere(value) && value.energie !== EnergieChauffage.enum.electricite
	);
}

export function isChaudiereElectrique(
	value: Generateur,
): value is ChaudiereElectrique {
	return (
		isChaudiere(value) && value.energie === EnergieChauffage.enum.electricite
	);
}

export function isPoeleBouilleur(value: Generateur): value is PoeleBouilleur {
	return value.type === Type.enum.poele_bouilleur;
}

export function isPoeleOuInsert(value: Generateur): value is PoeleOuInsert {
	return (
		value.type === Type.enum.cuisiniere ||
		value.type === Type.enum.foyer_ferme ||
		value.type === Type.enum.insert ||
		value.type === Type.enum.poele
	);
}

export function isGenerateurAirChaud(
	value: Generateur,
): value is GenerateurAirChaud {
	return value.type === Type.enum.generateur_air_chaud;
}

export function isGenerateurAirChaudCombustion(
	value: Generateur,
): value is GenerateurAirChaudCombustion {
	return (
		isGenerateurAirChaud(value) &&
		value.energie !== EnergieChauffage.enum.electricite
	);
}

export function isGenerateurAirChaudElectrique(
	value: Generateur,
): value is GenerateurAirChaudElectrique {
	return (
		isGenerateurAirChaud(value) &&
		value.energie === EnergieChauffage.enum.electricite
	);
}

export function isRadiateurGaz(value: Generateur): value is RadiateurGaz {
	return value.type === Type.enum.radiateur_gaz;
}

export function isEmetteurElectrique(
	value: Generateur,
): value is EmetteurElectrique {
	return (
		value.type === Type.enum.convecteur_bi_jonction ||
		value.type === Type.enum.convecteur_electrique ||
		value.type === Type.enum.panneau_rayonnant_electrique ||
		value.type === Type.enum.plafond_rayonnant_electrique ||
		value.type === Type.enum.plancher_rayonnant_electrique ||
		value.type === Type.enum.radiateur_electrique ||
		value.type === Type.enum.radiateur_electrique_accumulation
	);
}

export function isPac(value: Generateur): value is Pac {
	return (
		value.type === Type.enum.pac_air_air ||
		value.type === Type.enum.pac_air_eau ||
		value.type === Type.enum.pac_eau_eau ||
		value.type === Type.enum.pac_eau_glycolee_eau ||
		value.type === Type.enum.pac_geothermique
	);
}

export function isPacAirAir(value: Generateur): value is PacAirAir {
	return value.type === Type.enum.pac_air_air;
}

export function isPacClassique(value: Generateur): value is PacClassique {
	return (
		(value.type === Type.enum.pac_air_eau ||
			value.type === Type.enum.pac_eau_eau ||
			value.type === Type.enum.pac_eau_glycolee_eau ||
			value.type === Type.enum.pac_geothermique) &&
		value.bienergie === null
	);
}

export function isPacHybride(value: Generateur): value is PacHybride {
	return (
		(value.type === Type.enum.pac_air_eau ||
			value.type === Type.enum.pac_eau_eau ||
			value.type === Type.enum.pac_eau_glycolee_eau ||
			value.type === Type.enum.pac_geothermique) &&
		value.bienergie !== null
	);
}

export function isReseauChaleur(value: Generateur): value is ReseauChaleur {
	return value.type === Type.enum.reseau_chaleur;
}

export function isGenerateurCollectifInconnu(
	value: Generateur,
): value is GenerateurCollectifInconnu {
	return value.type === null;
}

export function isGenerateurMultiBatiment(value: Generateur): boolean {
	return value.position.generateur_multi_batiment;
}

export function isGenerateurDivise(value: Generateur): boolean {
	return (
		value.type === Type.enum.convecteur_bi_jonction ||
		value.type === Type.enum.convecteur_electrique ||
		value.type === Type.enum.panneau_rayonnant_electrique ||
		value.type === Type.enum.plafond_rayonnant_electrique ||
		value.type === Type.enum.plancher_rayonnant_electrique ||
		value.type === Type.enum.radiateur_electrique ||
		value.type === Type.enum.radiateur_electrique_accumulation ||
		value.type === Type.enum.generateur_air_chaud ||
		value.type === Type.enum.pac_air_air ||
		value.type === Type.enum.cuisiniere ||
		value.type === Type.enum.foyer_ferme ||
		value.type === Type.enum.insert ||
		value.type === Type.enum.poele ||
		value.type === Type.enum.radiateur_gaz
	);
}

export function isGenerateurCentral(value: Generateur): boolean {
	return (
		value.type === Type.enum.chaudiere ||
		value.type === Type.enum.generateur_air_chaud ||
		value.type === Type.enum.pac_air_air ||
		value.type === Type.enum.pac_air_eau ||
		value.type === Type.enum.pac_eau_eau ||
		value.type === Type.enum.pac_eau_glycolee_eau ||
		value.type === Type.enum.pac_geothermique ||
		value.type === Type.enum.poele_bouilleur ||
		value.type === Type.enum.reseau_chaleur ||
		value.type === null
	);
}
