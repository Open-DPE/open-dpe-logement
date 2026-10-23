import { chauffage } from "../common.js";

export type Generateur = chauffage.generateur.Generateur;

export type ChaudiereCombustion = chauffage.generateur.ChaudiereCombustion;

export type ChaudiereBois = chauffage.generateur.ChaudiereCombustion & {
	energie:
		| typeof chauffage.generateur.EnergieChauffage.enum.bois_buche
		| typeof chauffage.generateur.EnergieChauffage.enum.bois_granule
		| typeof chauffage.generateur.EnergieChauffage.enum.bois_plaquette;
};

export type ChaudiereElectrique = chauffage.generateur.ChaudiereElectrique;

export type PoeleBouilleur = chauffage.generateur.PoeleBouilleur;

export type GenerateurAirChaudCombustion =
	chauffage.generateur.GenerateurAirChaudCombustion;

export type GenerateurAirChaudElectrique =
	chauffage.generateur.GenerateurAirChaudElectrique;

export type RadiateurGaz = chauffage.generateur.RadiateurGaz;

export type EmetteurElectrique = chauffage.generateur.EmetteurElectrique;

export type PoeleOuInsert = chauffage.generateur.PoeleOuInsert;

export type PacAirAir = chauffage.generateur.PacAirAir;

export type PacClassique = chauffage.generateur.PacClassique;

export type PacHybride = chauffage.generateur.PacHybride;

export type ReseauChaleur = chauffage.generateur.ReseauChaleur;

export type Pac = PacClassique | PacHybride | PacAirAir;

export type GenerateurCombustion =
	| ChaudiereCombustion
	| PoeleBouilleur
	| GenerateurAirChaudCombustion
	| RadiateurGaz
	| PacHybride;

/**
 * @rule chauffage . generateur . est chaudiere combustion
 */
export function estChaudiereCombustion(
	value: Generateur,
): value is ChaudiereCombustion {
	return chauffage.generateur.isChaudiereCombustion(value);
}

/**
 * @rule chauffage . generateur . est chaudiere bois
 */
export function estChaudiereBois(value: Generateur): value is ChaudiereBois {
	return (
		chauffage.generateur.isChaudiereCombustion(value) &&
		(value.energie === chauffage.generateur.EnergieChauffage.enum.bois_buche ||
			value.energie ===
				chauffage.generateur.EnergieChauffage.enum.bois_granule ||
			value.energie ===
				chauffage.generateur.EnergieChauffage.enum.bois_plaquette)
	);
}

/**
 * @rule chauffage . generateur . est chaudiere electrique
 */
export function estChaudiereElectrique(
	value: Generateur,
): value is ChaudiereElectrique {
	return chauffage.generateur.isChaudiereElectrique(value);
}

/**
 * @rule chauffage . generateur . est poele bouilleur
 */
export function estPoeleBouilleur(value: Generateur): value is PoeleBouilleur {
	return chauffage.generateur.isPoeleBouilleur(value);
}

/**
 * @rule chauffage . generateur . est generateur air chaud combustion
 */
export function estGenerateurAirChaudCombustion(
	value: Generateur,
): value is GenerateurAirChaudCombustion {
	return chauffage.generateur.isGenerateurAirChaudCombustion(value);
}

/**
 * @rule chauffage . generateur . est generateur air chaud electrique
 */
export function estGenerateurAirChaudElectrique(
	value: Generateur,
): value is GenerateurAirChaudElectrique {
	return chauffage.generateur.isGenerateurAirChaudElectrique(value);
}

/**
 * @rule chauffage . generateur . est radiateur gaz
 */
export function estRadiateurGaz(value: Generateur): value is RadiateurGaz {
	return chauffage.generateur.isRadiateurGaz(value);
}

/**
 * @rule chauffage . generateur . est emetteur electrique
 */
export function estEmetteurElectrique(
	value: Generateur,
): value is EmetteurElectrique {
	return chauffage.generateur.isEmetteurElectrique(value);
}

/**
 * @rule chauffage . generateur . est poele ou insert
 */
export function estPoeleOuInsert(value: Generateur): value is PoeleOuInsert {
	return chauffage.generateur.isPoeleOuInsert(value);
}

/**
 * @rule chauffage . generateur . est pac air air
 */
export function estPacAirAir(value: Generateur): value is PacAirAir {
	return chauffage.generateur.isPacAirAir(value);
}

/**
 * @rule chauffage . generateur . est pac classique
 */
export function estPacClassique(value: Generateur): value is PacClassique {
	return chauffage.generateur.isPacClassique(value);
}

/**
 * @rule chauffage . generateur . est pac hybride
 */
export function estPacHybride(value: Generateur): value is PacHybride {
	return chauffage.generateur.isPacHybride(value);
}

/**
 * @rule chauffage . generateur . est reseau chaleur
 */
export function estReseauChaleur(value: Generateur): value is ReseauChaleur {
	return chauffage.generateur.isReseauChaleur(value);
}

/**
 * @rule chauffage . generateur . est pac
 */
export function estPac(value: Generateur): value is Pac {
	return estPacClassique(value) || estPacHybride(value) || estPacAirAir(value);
}

/**
 * @rule chauffage . generateur . est combustion
 */
export function estGenerateurCombustion(
	value: Generateur,
): value is GenerateurCombustion {
	return (
		estChaudiereCombustion(value) ||
		estPoeleBouilleur(value) ||
		estGenerateurAirChaudCombustion(value) ||
		estRadiateurGaz(value) ||
		estPacHybride(value)
	);
}
