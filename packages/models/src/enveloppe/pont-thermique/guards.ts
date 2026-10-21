import { TypeLiaison } from "./enums.js";
import type {
	Liaison,
	LiaisonPlancherBasMur,
	LiaisonPlancherHautMur,
	LiaisonPlancherIntermediaireMur,
	LiaisonBaieMur,
	LiaisonPorteMur,
	LiaisonRefendMur,
} from "./types.js";

export function isLiaisonPlancherBasMur(
	value: Liaison,
): value is LiaisonPlancherBasMur {
	return value.type === TypeLiaison.enum.plancher_bas_mur;
}

export function isLiaisonPlancherHautMur(
	value: Liaison,
): value is LiaisonPlancherHautMur {
	return value.type === TypeLiaison.enum.plancher_haut_mur;
}

export function isLiaisonBaieMur(value: Liaison): value is LiaisonBaieMur {
	return value.type === TypeLiaison.enum.baie_mur;
}

export function isLiaisonPorteMur(value: Liaison): value is LiaisonPorteMur {
	return value.type === TypeLiaison.enum.porte_mur;
}

export function isLiaisonPlancherIntermediaireMur(
	value: Liaison,
): value is LiaisonPlancherIntermediaireMur {
	return value.type === TypeLiaison.enum.plancher_intermediaire_mur;
}

export function isLiaisonRefendMur(value: Liaison): value is LiaisonRefendMur {
	return value.type === TypeLiaison.enum.refend_mur;
}
