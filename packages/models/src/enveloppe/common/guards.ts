import { Mitoyennete } from "./enums.js";

import type {
	Position,
	PositionLocalNonChauffe,
	PositionAutres,
	Isolation,
	SansIsolation,
	IsolationInconnue,
	TypeIsolationInconnue,
	IsolationConnue,
} from "./types.js";

export function isPositionLocalNonChauffe(
	value: Position,
): value is PositionLocalNonChauffe {
	return value.mitoyennete === Mitoyennete.enum.local_non_chauffe;
}

export function isPositionAutres(value: Position): value is PositionAutres {
	return value.mitoyennete !== Mitoyennete.enum.local_non_chauffe;
}

export function isSansIsolation(value: Isolation): value is SansIsolation {
	return value.etat === false;
}

export function isIsolationInconnue(
	value: Isolation,
): value is IsolationInconnue {
	return value.etat === null;
}

export function isTypeIsolationInconnue(
	value: Isolation,
): value is TypeIsolationInconnue {
	return value.etat === true && value.type === null;
}

export function isIsolationConnue(value: Isolation): value is IsolationConnue {
	return value.etat === true && value.type !== null;
}
