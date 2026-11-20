import { generateur } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const accumulateur_gaz = defineTable({
	titre: "Caractéristiques des accumulateurs gaz",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "14.1.3 Accumulateur gaz",
	},
	get: (q: Query): Result => {
		switch (q.mode_combustion) {
			case generateur.ModeCombustion.condensation:
				return TABLE.Condensation;
			default:
				if (q.annee_installation < 1990) {
					return TABLE.Classique["Avant 1990"];
				} else if (q.annee_installation <= 2000) {
					return TABLE.Classique["1990-2000"];
				} else {
					return TABLE.Classique["Après 2000"];
				}
		}
	},
});

type Query = {
	mode_combustion: generateur.ModeCombustion;
	annee_installation: number;
};

type Result = {
	Rpn: number;
	Pveilleuse: number | null;
};

const TABLE = {
	Classique: {
		"Avant 1990": { Rpn: 81 / 100, Pveilleuse: 200 },
		"1990-2000": { Rpn: 84 / 100, Pveilleuse: 150 },
		"Après 2000": { Rpn: 84 / 100, Pveilleuse: 150 },
	},
	Condensation: { Rpn: 98 / 100, Pveilleuse: null },
};

export default accumulateur_gaz;
