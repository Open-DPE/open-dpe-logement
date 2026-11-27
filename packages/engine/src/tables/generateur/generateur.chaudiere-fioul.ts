import { generateur } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const chaudiere_fioul = defineTable({
	titre: "Chaudière fioul",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section:
			"13.2.2 Valeurs par défaut des caractéristiques des chaudières gaz et fioul",
	},
	get: (q: Query): Result => {
		switch (q.mode_combustion) {
			case generateur.ModeCombustion.standard:
				if (q.annee_installation < 1970) return TABLE.Classique["Avant 1970"];
				if (q.annee_installation <= 1975) return TABLE.Classique["1970 - 1975"];
				if (q.annee_installation <= 1980) return TABLE.Classique["1976 - 1980"];
				if (q.annee_installation <= 1990) return TABLE.Classique["1981 - 1990"];
				if (q.annee_installation <= 2015) return TABLE.Standard["1991 - 2015"];
				return TABLE.Standard["A partir de 2016"];
			case generateur.ModeCombustion.basse_temperature:
				return q.annee_installation <= 2015
					? TABLE["Basse Température"]["1991 - 2015"]
					: TABLE["Basse Température"]["A partir de 2016"];
			case generateur.ModeCombustion.condensation:
				if (q.annee_installation <= 2015)
					return TABLE.Condensation["1996 - 2015"];
				if (q.pn <= 70)
					return TABLE.Condensation["A partir de 2016"]["Pn ≤ 70 kW"];
				if (q.pn <= 400)
					return TABLE.Condensation["A partir de 2016"]["70 kW < Pn ≤ 400 kW"];
				return TABLE.Condensation["A partir de 2016"]["Pn > 400 kW"];
		}
	},
});

type Query = {
	mode_combustion: generateur.ModeCombustion;
	annee_installation: number;
	pn: number;
};

/** Formule du corpus : `Pn` (kW), `logPn` (log décimal de Pn), `E` et `F`. */
type Formule = (p: {
	Pn: number;
	logPn: number;
	E: number;
	F: number;
}) => number;

type Result = {
	Rpn: Formule;
	Rpint: Formule;
	Qp0: Formule;
	Pveilleuse: number | null;
};

/**
 * Pas de veilleuse pour les chaudières fioul dans le corpus : Pveilleuse = `null`.
 */
const TABLE = {
	Classique: {
		"Avant 1970": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => (4 / 100) * Pn,
			Pveilleuse: null,
		},
		"1970 - 1975": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => (3 / 100) * Pn,
			Pveilleuse: null,
		},
		"1976 - 1980": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => (2 / 100) * Pn,
			Pveilleuse: null,
		},
		"1981 - 1990": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: null,
		},
	},
	Standard: {
		"1991 - 2015": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: null,
		},
		"A partir de 2016": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn, logPn, E, F }) => (Pn * (E + F * logPn)) / 100,
			Pveilleuse: null,
		},
	},
	"Basse Température": {
		"1991 - 2015": {
			Rpn: ({ logPn }) => (87.5 + 1.5 * logPn) / 100,
			Rpint: ({ logPn }) => (87.5 + 1.5 * logPn) / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: null,
		},
		"A partir de 2016": {
			Rpn: ({ logPn }) => (87.5 + 1.5 * logPn) / 100,
			Rpint: ({ logPn }) => (87.5 + 1.5 * logPn) / 100,
			Qp0: ({ Pn, logPn, E, F }) => (Pn * (E + F * logPn)) / 100,
			Pveilleuse: null,
		},
	},
	Condensation: {
		"1996 - 2015": {
			Rpn: ({ logPn }) => (91 + logPn) / 100,
			Rpint: ({ logPn }) => (97 + logPn) / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: null,
		},
		"A partir de 2016": {
			"Pn ≤ 70 kW": {
				Rpn: ({ logPn }) => (91 + 3 * logPn) / 100,
				Rpint: ({ logPn }) => (98 + 3 * logPn) / 100,
				Qp0: ({ Pn }) => (0.5 / 100) * Pn,
				Pveilleuse: null,
			},
			"70 kW < Pn ≤ 400 kW": {
				Rpn: ({ logPn }) => (94 + logPn) / 100,
				Rpint: ({ logPn }) => (100 + logPn) / 100,
				Qp0: ({ Pn }) => (0.6 / 100) * Pn,
				Pveilleuse: null,
			},
			"Pn > 400 kW": {
				Rpn: () => 96.6 / 100,
				Rpint: () => 102.6 / 100,
				Qp0: ({ Pn }) => (0.3 / 100) * Pn,
				Pveilleuse: null,
			},
		},
	},
} satisfies Record<string, Record<string, Result | Record<string, Result>>>;

export default chaudiere_fioul;
