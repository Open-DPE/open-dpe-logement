import { Mitoyennete } from "../common/enums.js";
import {
	PositionBase,
	Position,
	PositionLocalNonChauffe,
	PositionAutres,
} from "./types.js";

export function isPosition(value: PositionBase): value is Position {
	return isPositionLocalNonChauffe(value) || isPositionAutres(value);
}

export function isPositionLocalNonChauffe(
	value: PositionBase,
): value is PositionLocalNonChauffe {
	return value.mitoyennete === Mitoyennete.enum.local_non_chauffe;
}

export function isPositionAutres(value: PositionBase): value is PositionAutres {
	return value.mitoyennete !== Mitoyennete.enum.local_non_chauffe;
}
