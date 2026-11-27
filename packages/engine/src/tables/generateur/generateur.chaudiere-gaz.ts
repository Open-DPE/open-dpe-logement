import { generateur } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const chaudiere_gaz = defineTable({
	titre: "Chaudière à gaz",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section:
			"13.2.2 Valeurs par défaut des caractéristiques des chaudières gaz et fioul",
	},
	get: (q: Query): Result => {
		switch (q.mode_combustion) {
			case generateur.ModeCombustion.standard:
				if (q.annee_installation <= 1980) return TABLE.Classique["Avant 1980"];
				if (q.annee_installation <= 1985) return TABLE.Classique["1981 - 1985"];
				if (q.annee_installation <= 1990) return TABLE.Classique["1986 - 1990"];
				if (q.annee_installation <= 2000) return TABLE.Standard["1991 - 2000"];
				if (q.annee_installation <= 2015) return TABLE.Standard["2001 - 2015"];
				return TABLE.Standard["A partir de 2016"];
			case generateur.ModeCombustion.basse_temperature:
				if (q.annee_installation <= 2000)
					return TABLE["Basse Température"]["1991 - 2000"];
				if (q.annee_installation <= 2015)
					return TABLE["Basse Température"]["2001 - 2015"];
				return TABLE["Basse Température"]["A partir de 2016"];
			case generateur.ModeCombustion.condensation:
				if (q.annee_installation <= 1985)
					return TABLE.Condensation["1981 - 1985"];
				if (q.annee_installation <= 2000)
					return TABLE.Condensation["1986 - 2000"];
				if (q.annee_installation <= 2015)
					return TABLE.Condensation["2001 - 2015"];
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
 * Pveilleuse (W) : `null` lorsque la case du corpus est vide.
 */
const TABLE = {
	Classique: {
		"Avant 1980": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => (4 / 100) * Pn,
			Pveilleuse: 240,
		},
		"1981 - 1985": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => (2 / 100) * Pn,
			Pveilleuse: 150,
		},
		"1986 - 1990": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => (1.5 / 100) * Pn,
			Pveilleuse: 150,
		},
	},
	Standard: {
		"1991 - 2000": {
			Rpn: ({ logPn }) => (84 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (80 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => (1.2 / 100) * Pn,
			Pveilleuse: 120,
		},
		"2001 - 2015": {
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
		"1991 - 2000": {
			Rpn: ({ logPn }) => (87.5 + 1.5 * logPn) / 100,
			Rpint: ({ logPn }) => (87.5 + 1.5 * logPn) / 100,
			Qp0: ({ Pn }) => (1.2 / 100) * Pn,
			Pveilleuse: 120,
		},
		"2001 - 2015": {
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
		"1981 - 1985": {
			Rpn: ({ logPn }) => (91 + logPn) / 100,
			Rpint: ({ logPn }) => (97 + logPn) / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: 150,
		},
		"1986 - 2000": {
			Rpn: ({ logPn }) => (91 + logPn) / 100,
			Rpint: ({ logPn }) => (97 + logPn) / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: 120,
		},
		"2001 - 2015": {
			Rpn: ({ logPn }) => (91 + logPn) / 100,
			Rpint: ({ logPn }) => (97 + logPn) / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: null,
		},
		"A partir de 2016": {
			"Pn ≤ 70 kW": {
				Rpn: ({ logPn }) => (91 + 3 * logPn) / 100,
				Rpint: ({ logPn }) => (103 + 2.5 * logPn) / 100,
				Qp0: ({ Pn }) => (0.5 / 100) * Pn,
				Pveilleuse: null,
			},
			"70 kW < Pn ≤ 400 kW": {
				Rpn: ({ logPn }) => (94 + logPn) / 100,
				Rpint: ({ logPn }) => (105 + 0.5 * logPn) / 100,
				Qp0: ({ Pn }) => (0.3 / 100) * Pn,
				Pveilleuse: null,
			},
			"Pn > 400 kW": {
				Rpn: () => 96.6 / 100,
				Rpint: () => 106.3 / 100,
				Qp0: ({ Pn }) => (0.3 / 100) * Pn,
				Pveilleuse: null,
			},
		},
	},
} satisfies Record<string, Record<string, Result | Record<string, Result>>>;

export default chaudiere_gaz;
