import { TypeVitrage } from "../../baie/enums.js";
import {
	Position,
	PositionVerticale,
	PositionHorizontale,
	Baie,
	BaieVitree,
	BaieAutre,
} from "./types.js";

export function isPositionVerticale(
	value: Position,
): value is PositionVerticale {
	return value.inclinaison > 0;
}

export function isPositionHorizontale(
	value: Position,
): value is PositionHorizontale {
	return value.inclinaison === 0;
}

export function isBaieVitree(value: Baie): value is BaieVitree {
	return (
		value.type_vitrage === TypeVitrage.enum.polycarbonate ||
		value.type_vitrage === TypeVitrage.enum.brique_verre
	);
}

export function isBaieAutre(value: Baie): value is BaieAutre {
	return (
		value.type_vitrage !== TypeVitrage.enum.polycarbonate &&
		value.type_vitrage !== TypeVitrage.enum.brique_verre
	);
}
