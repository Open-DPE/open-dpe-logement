import { generateur } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const chaudiere_bois = defineTable({
	titre: "Chaudière bois",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "13.2.2.3 Chaudières bois",
	},
	get: (q: Query): Result => {
		switch (q.energie) {
			case generateur.EnergieGenerateur.bois_buche:
			case generateur.EnergieGenerateur.bois_plaquette:
			case generateur.EnergieGenerateur.charbon:
				if (q.annee_installation < 1978)
					return TABLE["Chaudière bois bûche ou plaquette < 1978"][readPn(q)];
				if (q.annee_installation <= 1994)
					return TABLE["Chaudière bois bûche ou plaquette 1978-1994"][
						readPn(q)
					];
				if (q.annee_installation <= 2003)
					return TABLE["Chaudière bois bûche ou plaquette 1995-2003"][
						readPn(q)
					];
				if (q.annee_installation <= 2012)
					return TABLE["Chaudière bois bûche ou plaquette 2004-2012"][
						readPn(q)
					];
				if (q.annee_installation <= 2017)
					return TABLE["Chaudière bois bûche ou plaquette 2013-2017"][
						readPn(q)
					];
				if (q.annee_installation <= 2019)
					return TABLE["Chaudière bois bûche ou plaquette 2018-2019"][
						readPn(q)
					];
				return TABLE["Chaudière bois bûche ou plaquette > 2019"][
					readPnRecent(q)
				];
			case generateur.EnergieGenerateur.bois_granule:
				if (q.annee_installation < 1978)
					return TABLE["Chaudière bois granulés < 1978"][readPn(q)];
				if (q.annee_installation <= 1994)
					return TABLE["Chaudière bois granulés 1978-1994"][readPn(q)];
				if (q.annee_installation <= 2003)
					return TABLE["Chaudière bois granulés 1995-2003"][readPn(q)];
				if (q.annee_installation <= 2012)
					return TABLE["Chaudière bois granulés 2004-2012"][readPn(q)];
				if (q.annee_installation <= 2019)
					return TABLE["Chaudière bois granulés 2013-2019"][readPn(q)];
				return TABLE["Chaudière bois granulés > 2019"][readPnRecent(q)];
		}
	},
});

type Query = {
	energie:
		| typeof generateur.EnergieGenerateur.bois_buche
		| typeof generateur.EnergieGenerateur.bois_granule
		| typeof generateur.EnergieGenerateur.bois_plaquette
		| typeof generateur.EnergieGenerateur.charbon;
	annee_installation: number;
	pn: number;
};

/** Formule du corpus : `Pn` (kW) et `logPn` (log décimal de Pn). */
type Formule = (p: { Pn: number; logPn: number }) => number;

/**
 * `Pn` : puissance retenue par le corpus (puissance réelle, ou 70 kW au-delà).
 */
type Result = {
	Pn: Formule;
	Rpn: Formule;
	Rpint: Formule;
	Qp0: Formule;
};

const readPn = (q: Query) => {
	if (q.pn <= 70) return "Pn ≤ 70";
	if (q.pn <= 400) return "70 < Pn ≤ 400";
	return "Pn > 400";
};

/** Générateurs postérieurs à 2019 : la classe Pn ≤ 70 est scindée à 20 kW */
const readPnRecent = (q: Query) => {
	if (q.pn <= 20) return "Pn ≤ 20";
	if (q.pn <= 70) return "20 < Pn ≤ 70";
	if (q.pn <= 400) return "70 < Pn ≤ 400";
	return "Pn > 400";
};

const TABLE = {
	"Chaudière bois bûche ou plaquette < 1978": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (47 + 6 * logPn) / 100,
			Rpint: ({ logPn }) => (48 + 6 * logPn) / 100,
			Qp0: ({ Pn }) => 0.08 * Pn * Pn ** -0.27,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 1.8,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 1.1,
		},
	},
	"Chaudière bois bûche ou plaquette 1978-1994": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (47 + 6 * logPn) / 100,
			Rpint: ({ logPn }) => (48 + 6 * logPn) / 100,
			Qp0: ({ Pn }) => 0.07 * Pn * Pn ** -0.3,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 1.4,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 0.8,
		},
	},
	"Chaudière bois bûche ou plaquette 1995-2003": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (47 + 6 * logPn) / 100,
			Rpint: ({ logPn }) => (48 + 6 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 1.1,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 0.5,
		},
	},
	"Chaudière bois bûche ou plaquette 2004-2012": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (57 + 6 * logPn) / 100,
			Rpint: ({ logPn }) => (58 + 6 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 68 / 100,
			Rpint: () => 69 / 100,
			Qp0: () => 1.1,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 68 / 100,
			Rpint: () => 69 / 100,
			Qp0: () => 0.5,
		},
	},
	"Chaudière bois bûche ou plaquette 2013-2017": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (67 + 6 * logPn) / 100,
			Rpint: ({ logPn }) => (68 + 6 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 78 / 100,
			Rpint: () => 79 / 100,
			Qp0: () => 1.1,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 78 / 100,
			Rpint: () => 79 / 100,
			Qp0: () => 0.5,
		},
	},
	"Chaudière bois bûche ou plaquette 2018-2019": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (80 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (77 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 84 / 100,
			Rpint: () => 83 / 100,
			Qp0: () => 1.1,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 84 / 100,
			Rpint: () => 83 / 100,
			Qp0: () => 0.5,
		},
	},
	"Chaudière bois bûche ou plaquette > 2019": {
		"Pn ≤ 20": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (89 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (84 + 2 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"20 < Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (90 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (85 + 2 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 94 / 100,
			Rpint: () => 89 / 100,
			Qp0: () => 1.1,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 94 / 100,
			Rpint: () => 89 / 100,
			Qp0: () => 0.5,
		},
	},
	"Chaudière bois granulés < 1978": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (47 + 6 * logPn) / 100,
			Rpint: ({ logPn }) => (48 + 6 * logPn) / 100,
			Qp0: ({ Pn }) => 0.08 * Pn * Pn ** -0.27,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 1.8,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 1.1,
		},
	},
	"Chaudière bois granulés 1978-1994": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (47 + 6 * logPn) / 100,
			Rpint: ({ logPn }) => (48 + 6 * logPn) / 100,
			Qp0: ({ Pn }) => 0.07 * Pn * Pn ** -0.3,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 1.4,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 58 / 100,
			Rpint: () => 59 / 100,
			Qp0: () => 0.8,
		},
	},
	"Chaudière bois granulés 1995-2003": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (57 + 6 * logPn) / 100,
			Rpint: ({ logPn }) => (58 + 6 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 68 / 100,
			Rpint: () => 69 / 100,
			Qp0: () => 1.1,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 68 / 100,
			Rpint: () => 69 / 100,
			Qp0: () => 0.5,
		},
	},
	"Chaudière bois granulés 2004-2012": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (67 + 6 * logPn) / 100,
			Rpint: ({ logPn }) => (68 + 6 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 78 / 100,
			Rpint: () => 79 / 100,
			Qp0: () => 1.1,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 78 / 100,
			Rpint: () => 79 / 100,
			Qp0: () => 0.5,
		},
	},
	"Chaudière bois granulés 2013-2019": {
		"Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (80 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (77 + 3 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 84 / 100,
			Rpint: () => 83 / 100,
			Qp0: () => 1.1,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 84 / 100,
			Rpint: () => 83 / 100,
			Qp0: () => 0.5,
		},
	},
	"Chaudière bois granulés > 2019": {
		"Pn ≤ 20": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (91 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (88 + 2 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"20 < Pn ≤ 70": {
			Pn: ({ Pn }) => Pn,
			Rpn: ({ logPn }) => (92 + 2 * logPn) / 100,
			Rpint: ({ logPn }) => (89 + 2 * logPn) / 100,
			Qp0: ({ Pn }) => 0.085 * Pn * Pn ** -0.4,
		},
		"70 < Pn ≤ 400": {
			Pn: () => 70,
			Rpn: () => 96 / 100,
			Rpint: () => 93 / 100,
			Qp0: () => 1.1,
		},
		"Pn > 400": {
			Pn: () => 70,
			Rpn: () => 96 / 100,
			Rpint: () => 93 / 100,
			Qp0: () => 0.5,
		},
	},
} satisfies Record<string, Record<string, Result>>;

export default chaudiere_bois;
