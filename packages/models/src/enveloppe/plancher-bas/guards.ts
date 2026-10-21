import { Mitoyennete } from "../common/enums.js";
import type { Position, PositionTerrePlein, PositionAutres } from "./types.js";

export function isPositionTerrePlein(
	value: Position,
): value is PositionTerrePlein {
	return (
		value.mitoyennete === Mitoyennete.enum.vide_sanitaire ||
		value.mitoyennete === Mitoyennete.enum.terre_plein ||
		value.mitoyennete === Mitoyennete.enum.sous_sol_non_chauffe
	);
}

export function isPositionAutres(value: Position): value is PositionAutres {
	return !isPositionTerrePlein(value);
}
