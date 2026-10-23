import { ecs } from "../common.js";

export type Generateur = ecs.generateur.Generateur;

export type ChaudiereCombustion = ecs.generateur.ChaudiereCombustion;

export type ChaudiereBois = ChaudiereCombustion & {
	energie:
		| typeof ecs.generateur.EnergieEcs.enum.bois_buche
		| typeof ecs.generateur.EnergieEcs.enum.bois_granule
		| typeof ecs.generateur.EnergieEcs.enum.bois_plaquette
		| typeof ecs.generateur.EnergieEcs.enum.charbon;
};

export type ChaudiereElectrique = ecs.generateur.ChaudiereElectrique;

export type PoeleBouilleur = ecs.generateur.PoeleBouilleur;

export type ChauffeEauCombustion = ecs.generateur.ChauffeEauGaz;

export type ChauffeEauElectrique = ecs.generateur.ChauffeEauElectrique;

export type ChauffeEauThermodynamique =
	ecs.generateur.ChauffeEauThermodynamique;

export type PacSimple = ecs.generateur.PacSimple;

export type PacHybride = ecs.generateur.PacHybride;

export type ReseauChaleur = ecs.generateur.ReseauChaleur;

export type Pac = ChauffeEauThermodynamique | PacSimple | PacHybride;

export type GenerateurCombustion =
	ChaudiereCombustion | PoeleBouilleur | ChauffeEauCombustion | PacHybride;

/**
 * @rule ecs . generateur . est chaudiere combustion
 */
export function estChaudiereCombustion(
	value: Generateur,
): value is ChaudiereCombustion {
	return ecs.generateur.isChaudiereCombustion(value);
}

/**
 * @rule ecs . generateur . est chaudiere bois
 */
export function estChaudiereBois(value: Generateur): value is ChaudiereBois {
	return (
		estChaudiereCombustion(value) &&
		(value.energie === ecs.generateur.EnergieEcs.enum.bois_buche ||
			value.energie === ecs.generateur.EnergieEcs.enum.bois_granule ||
			value.energie === ecs.generateur.EnergieEcs.enum.bois_plaquette ||
			value.energie === ecs.generateur.EnergieEcs.enum.charbon)
	);
}

/**
 * @rule ecs . generateur . est chaudiere electrique
 */
export function estChaudiereElectrique(
	value: Generateur,
): value is ChaudiereElectrique {
	return ecs.generateur.isChaudiereElectrique(value);
}

/**
 * @rule ecs . generateur . est poele bouilleur
 */
export function estPoeleBouilleur(value: Generateur): value is PoeleBouilleur {
	return ecs.generateur.isPoeleBouilleur(value);
}

/**
 * @rule ecs . generateur . est chauffe eau combustion
 */
export function estChauffeEauCombustion(
	value: Generateur,
): value is ChauffeEauCombustion {
	return ecs.generateur.isChauffeEauGaz(value);
}

/**
 * @rule ecs . generateur . est chauffe eau electrique
 */
export function estChauffeEauElectrique(
	value: Generateur,
): value is ChauffeEauElectrique {
	return ecs.generateur.isChauffeEauElectrique(value);
}

/**
 * @rule ecs . generateur . est chauffe eau thermodynamique
 */
export function estChauffeEauThermodynamique(
	value: Generateur,
): value is ChauffeEauThermodynamique {
	return ecs.generateur.isChauffeEauThermodynamique(value);
}

/**
 * @rule ecs . generateur . est pac classique
 */
export function estPacClassique(value: Generateur): value is PacSimple {
	return ecs.generateur.isPacSimple(value);
}

/**
 * @rule ecs . generateur . est pac hybride
 */
export function estPacHybride(value: Generateur): value is PacHybride {
	return ecs.generateur.isPacHybride(value);
}

/**
 * @rule ecs . generateur . est reseau chaleur
 */
export function estReseauChaleur(value: Generateur): value is ReseauChaleur {
	return ecs.generateur.isReseauChaleur(value);
}

/**
 * @rule ecs . generateur . est pac
 */
export function estPac(value: Generateur): value is Pac {
	return (
		estChauffeEauThermodynamique(value) ||
		estPacClassique(value) ||
		estPacHybride(value)
	);
}

/**
 * @rule ecs . generateur . est generateur combustion
 */
export function estGenerateurCombustion(
	value: Generateur,
): value is GenerateurCombustion {
	return (
		estChaudiereCombustion(value) ||
		estPoeleBouilleur(value) ||
		estChauffeEauCombustion(value) ||
		estPacHybride(value)
	);
}
