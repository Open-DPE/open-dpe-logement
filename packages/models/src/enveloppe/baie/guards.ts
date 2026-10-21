import { TypeBaie, TypeVitrage } from "./enums.js";
import type {
	Position,
	PositionVerticale,
	PositionHorizontale,
	Vitrage,
	VitrageSimple,
	VitrageComplexe,
	VitrageBriqueVerre,
	VitragePolycarbonate,
	VitrageInconnu,
	Baie,
	BaieBriqueVerre,
	BaiePolycarbonate,
	BaieFenetreOuPorteFenetre,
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

export function isVitrageSimple(value: Vitrage): value is VitrageSimple {
	return value.type === TypeVitrage.enum.simple_vitrage;
}

export function isVitrageComplexe(value: Vitrage): value is VitrageComplexe {
	return (
		value.type === TypeVitrage.enum.double_vitrage ||
		value.type === TypeVitrage.enum.double_vitrage_fe ||
		value.type === TypeVitrage.enum.triple_vitrage ||
		value.type === TypeVitrage.enum.triple_vitrage_fe
	);
}

export function isVitrageBriqueVerre(
	value: Vitrage,
): value is VitrageBriqueVerre {
	return value.type === TypeVitrage.enum.brique_verre;
}

export function isVitragePolycarbonate(
	value: Vitrage,
): value is VitragePolycarbonate {
	return value.type === TypeVitrage.enum.polycarbonate;
}

export function isVitrageInconnu(value: Vitrage): value is VitrageInconnu {
	return value.type === null;
}

export function isBaieBriqueVerre(value: Baie): value is BaieBriqueVerre {
	return (
		value.type === TypeBaie.enum.brique_verre_pleine ||
		value.type === TypeBaie.enum.brique_verre_creuse
	);
}

export function isBaiePolycarbonate(value: Baie): value is BaiePolycarbonate {
	return value.type === TypeBaie.enum.polycarbonate;
}

export function isBaieFenetreOuPorteFenetre(
	value: Baie,
): value is BaieFenetreOuPorteFenetre {
	return (
		value.type === TypeBaie.enum.fenetre_battante ||
		value.type === TypeBaie.enum.fenetre_coulissante ||
		value.type === TypeBaie.enum.porte_fenetre_coulissante ||
		value.type === TypeBaie.enum.porte_fenetre_battante
	);
}
