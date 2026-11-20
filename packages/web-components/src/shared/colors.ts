import { Etiquette } from "@open-dpe-logement/schemas/diagnostic";
import { ConfortEte } from "@open-dpe-logement/schemas/enveloppe";

export const PERFORMANCE_COLORS = {
	A: "#2CAF85",
	B: "#A5CC74",
	C: "#F49838",
	D: "#E52322",
};

export const CONFORT_ETE_COLORS: Record<string, string> = {
	[ConfortEte.bon]: "#2CAF85",
	[ConfortEte.moyen]: "#F49838",
	[ConfortEte.insuffisant]: "#E52322",
};

export const ETIQUETTE_CLIMAT_COLORS: Record<string, string> = {
	[Etiquette.A]: "#A4DBF8",
	[Etiquette.B]: "#8CB4D3",
	[Etiquette.C]: "#7792B1",
	[Etiquette.D]: "#606F8F",
	[Etiquette.E]: "#4D5271",
	[Etiquette.F]: "#393551",
	[Etiquette.G]: "#281B35",
};

export const ETIQUETTE_ENERGIE_COLORS: Record<string, string> = {
	[Etiquette.A]: "#00A06D",
	[Etiquette.B]: "#52B153",
	[Etiquette.C]: "#A5CC74",
	[Etiquette.D]: "#F4E70F",
	[Etiquette.E]: "#F0B40F",
	[Etiquette.F]: "#EB8235",
	[Etiquette.G]: "#D7221F",
};
