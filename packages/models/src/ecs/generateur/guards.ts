import { Type, EnergieEcs } from "./enums.js";

import type {
	Generateur,
	Chaudiere,
	ChaudiereCombustion,
	ChaudiereElectrique,
	PoeleBouilleur,
	ChauffeEau,
	ChauffeEauGaz,
	ChauffeEauElectrique,
	ChauffeEauThermodynamique,
	Pac,
	PacSimple,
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
	return isChaudiere(value) && value.energie !== EnergieEcs.enum.electricite;
}

export function isChaudiereElectrique(
	value: Generateur,
): value is ChaudiereElectrique {
	return isChaudiere(value) && value.energie === EnergieEcs.enum.electricite;
}

export function isPoeleBouilleur(value: Generateur): value is PoeleBouilleur {
	return value.type === Type.enum.poele_bouilleur;
}

export function isChauffeEau(value: Generateur): value is ChauffeEau {
	return (
		value.type === Type.enum.chauffe_eau ||
		value.type === Type.enum.cet_air_ambiant ||
		value.type === Type.enum.cet_air_exterieur ||
		value.type === Type.enum.cet_air_extrait
	);
}

export function isChauffeEauGaz(value: Generateur): value is ChauffeEauGaz {
	return (
		value.type === Type.enum.chauffe_eau &&
		value.energie !== EnergieEcs.enum.electricite
	);
}

export function isChauffeEauElectrique(
	value: Generateur,
): value is ChauffeEauElectrique {
	return (
		value.type === Type.enum.chauffe_eau &&
		value.energie === EnergieEcs.enum.electricite
	);
}

export function isChauffeEauThermodynamique(
	value: Generateur,
): value is ChauffeEauThermodynamique {
	return (
		value.type === Type.enum.cet_air_ambiant ||
		value.type === Type.enum.cet_air_exterieur ||
		value.type === Type.enum.cet_air_extrait
	);
}

export function isPac(value: Generateur): value is Pac {
	return (
		value.type === Type.enum.pac_air_eau ||
		value.type === Type.enum.pac_eau_eau ||
		value.type === Type.enum.pac_eau_glycolee_eau ||
		value.type === Type.enum.pac_geothermique
	);
}

export function isPacSimple(value: Generateur): value is PacSimple {
	return isPac(value) && value.bienergie === null;
}

export function isPacHybride(value: Generateur): value is PacHybride {
	return isPac(value) && value.bienergie !== null;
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
