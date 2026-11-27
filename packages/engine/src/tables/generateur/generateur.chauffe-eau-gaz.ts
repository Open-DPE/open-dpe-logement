import { defineTable } from "../table.js";

const chauffe_eau_gaz = defineTable({
	titre: "Caractéristiques des chauffe-eau gaz",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "14.1.1 Production d'ECS seule instantanée par chauffe-eau gaz",
	},
	get: (q: Query): Result => TABLE[readPn(q)][readAnnee(q)],
});

type Query = {
	annee_installation: number;
	pn: number;
};

type Result = {
	Rpn: number;
	/** Formule du corpus : `Pn` (kW). */
	Qp0: (p: { Pn: number }) => number;
	Pveilleuse: number | null;
};

const readPn = (q: Query) => (q.pn <= 10 ? "Pn ≤ 10" : "Pn > 10");

const readAnnee = (q: Query) => {
	if (q.annee_installation < 1981) return "Avant 1981";
	if (q.annee_installation <= 1989) return "1981-1989";
	if (q.annee_installation <= 2000) return "1990-2000";
	if (q.annee_installation <= 2015) return "2001-2015";
	return "Après 2015";
};

const TABLE = {
	"Pn ≤ 10": {
		"Avant 1981": {
			Rpn: 70 / 100,
			Qp0: ({ Pn }) => (4 / 100) * Pn,
			Pveilleuse: 150,
		},
		"1981-1989": {
			Rpn: 75 / 100,
			Qp0: ({ Pn }) => (2 / 100) * Pn,
			Pveilleuse: 120,
		},
		"1990-2000": {
			Rpn: 81 / 100,
			Qp0: ({ Pn }) => (1.2 / 100) * Pn,
			Pveilleuse: 120,
		},
		"2001-2015": {
			Rpn: 82 / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: 100,
		},
		"Après 2015": {
			Rpn: 82 / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: null,
		},
	},
	"Pn > 10": {
		"Avant 1981": {
			Rpn: 70 / 100,
			Qp0: ({ Pn }) => (4 / 100) * Pn,
			Pveilleuse: 150,
		},
		"1981-1989": {
			Rpn: 75 / 100,
			Qp0: ({ Pn }) => (2 / 100) * Pn,
			Pveilleuse: 120,
		},
		"1990-2000": {
			Rpn: 82 / 100,
			Qp0: ({ Pn }) => (1.2 / 100) * Pn,
			Pveilleuse: 120,
		},
		"2001-2015": {
			Rpn: 84 / 100,
			Qp0: ({ Pn }) => (1 / 100) * Pn,
			Pveilleuse: 100,
		},
		"Après 2015": {
			Rpn: 84 / 100,
			Qp0: ({ Pn }) => (0.6 / 100) * Pn,
			Pveilleuse: null,
		},
	},
} satisfies Record<string, Record<string, Result>>;

export default chauffe_eau_gaz;
