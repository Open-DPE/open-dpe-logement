import type {
	EspaceTamponSolarise,
	LocalNonChauffe,
	LocalNonChauffeAutre,
	LocalNonChauffePerformance,
} from "../../src/enveloppe/local-non-chauffe/types.js";
import type {
	BaieAutre,
	BaieVitree,
	PositionHorizontale,
	PositionVerticale,
	Baie,
	BaiePerformance,
} from "../../src/enveloppe/local-non-chauffe/baie/types.js";
import type {
	Paroi,
	ParoiPerformance,
} from "../../src/enveloppe/local-non-chauffe/paroi/types.js";

// Identifiants déterministes (références croisées dans l'enveloppe)
export const LOCAL_NON_CHAUFFE_ID = "00000000-0000-4000-8000-000000000101";
export const ESPACE_TAMPON_SOLARISE_ID = "00000000-0000-4000-8000-000000000102";
export const LNC_PAROI_ID = "00000000-0000-4000-8000-000000000111";
export const LNC_BAIE_VERTICALE_ID = "00000000-0000-4000-8000-000000000121";
export const LNC_BAIE_HORIZONTALE_ID = "00000000-0000-4000-8000-000000000122";

// ---------------------------------------------------------------------------
// Paroi
// ---------------------------------------------------------------------------

export const LNC_PAROI: Paroi = {
	id: LNC_PAROI_ID,
	description: "Paroi du garage sur extérieur",
	isolation: false,
	position: { mitoyennete: "exterieur", surface: 15 },
};

export const withParoiPerformance = (value: Paroi): ParoiPerformance => ({
	...value,
	data: { aue: 15, aiu: 10, isolation: false },
});

// ---------------------------------------------------------------------------
// Baie
// ---------------------------------------------------------------------------

export const LNC_POSITION_VERTICALE: PositionVerticale = {
	surface: 2,
	mitoyennete: "exterieur",
	orientation: "sud",
	inclinaison: 90,
};

export const LNC_POSITION_HORIZONTALE: PositionHorizontale = {
	surface: 4,
	mitoyennete: "exterieur",
	orientation: "horizontale",
	inclinaison: 0,
};

/** Baie autre : vitrage classique (simple, double, triple). */
export const LNC_BAIE_AUTRE: BaieAutre = {
	id: LNC_BAIE_VERTICALE_ID,
	description: "Fenêtre double vitrage de la véranda",
	type_vitrage: "double_vitrage",
	materiau_menuiserie: "pvc",
	rupteur_pont_thermique: null,
	position: LNC_POSITION_VERTICALE,
};

/** Baie "vitrée" au sens du modèle : brique de verre ou polycarbonate. */
export const LNC_BAIE_VITREE: BaieVitree = {
	id: LNC_BAIE_HORIZONTALE_ID,
	description: "Toiture polycarbonate de la véranda",
	type_vitrage: "polycarbonate",
	materiau_menuiserie: null,
	rupteur_pont_thermique: null,
	position: LNC_POSITION_HORIZONTALE,
};

export const withBaiePerformance = (value: Baie): BaiePerformance => ({
	...value,
	data: { aue: 2, aiu: 0, sst: 1, t: 0.6, isolation: false },
});

// ---------------------------------------------------------------------------
// Local non chauffé
// ---------------------------------------------------------------------------

export const LOCAL_NON_CHAUFFE: LocalNonChauffeAutre = {
	id: LOCAL_NON_CHAUFFE_ID,
	description: "Garage",
	type: "garage",
	parois: [LNC_PAROI],
	baies: [],
};

export const ESPACE_TAMPON_SOLARISE: EspaceTamponSolarise = {
	id: ESPACE_TAMPON_SOLARISE_ID,
	description: "Véranda",
	type: "espace_tampon_solarise",
	parois: [],
	baies: [LNC_BAIE_AUTRE, LNC_BAIE_VITREE],
};

export const withPerformance = (
	value: LocalNonChauffe,
): LocalNonChauffePerformance => ({
	...value,
	parois: value.parois.map(withParoiPerformance),
	baies: value.baies.map(withBaiePerformance),
	data: {
		b: 0.8,
		aiu: 10,
		aue: 15,
		isolation_aiu: false,
		isolation_aue: false,
		uvue: null,
		sse: 0,
		ssd: 0,
		sst: 0,
		orientations: [],
		t: 0,
	},
});
