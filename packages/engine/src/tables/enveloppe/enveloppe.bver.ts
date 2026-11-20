import * as s from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";

const bver = defineTable({
	titre:
		"Coefficient de réduction des déperditions thermiques des espaces tampons solarisés",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "3.1 Détermination du coefficient de réduction des déperditions b",
	},
	get: (q: Query): number =>
		TABLE[readZoneClimatique(q)][readOrienatation(q)][readIsolationParoi(q)],
});

type Query = {
	zone_climatique: ZoneClimatique;
	orientation: Exclude<
		s.enveloppe.paroi.Orientation,
		typeof s.enveloppe.paroi.Orientation.horizontale
	>;
	isolation_paroi: boolean;
};

const readZoneClimatique = (q: Query) => {
	switch (q.zone_climatique) {
		case ZoneClimatique.H1a:
		case ZoneClimatique.H1b:
		case ZoneClimatique.H1c:
			return "H1";
		case ZoneClimatique.H2a:
		case ZoneClimatique.H2b:
		case ZoneClimatique.H2c:
		case ZoneClimatique.H2d:
			return "H2";
		case ZoneClimatique.H3:
			return "H3";
	}
};

const readOrienatation = (q: Query) => {
	switch (q.orientation) {
		case s.enveloppe.paroi.Orientation.nord:
			return "Nord";
		case s.enveloppe.paroi.Orientation.est:
		case s.enveloppe.paroi.Orientation.ouest:
			return "Est / Ouest";
		case s.enveloppe.paroi.Orientation.sud:
			return "Sud";
	}
};

const readIsolationParoi = (q: Query) => {
	return q.isolation_paroi ? "Isolé" : "Non isolé";
};

const TABLE = {
	H1: {
		Nord: {
			Isolé: 0.95,
			"Non isolé": 0.85,
		},
		"Est / Ouest": {
			Isolé: 0.63,
			"Non isolé": 0.6,
		},
		Sud: {
			Isolé: 0.58,
			"Non isolé": 0.55,
		},
	},
	H2: {
		Nord: {
			Isolé: 0.95,
			"Non isolé": 0.85,
		},
		"Est / Ouest": {
			Isolé: 0.6,
			"Non isolé": 0.58,
		},
		Sud: {
			Isolé: 0.57,
			"Non isolé": 0.55,
		},
	},
	H3: {
		Nord: {
			Isolé: 0.95,
			"Non isolé": 0.85,
		},
		"Est / Ouest": {
			Isolé: 0.53,
			"Non isolé": 0.53,
		},
		Sud: {
			Isolé: 0.48,
			"Non isolé": 0.55,
		},
	},
};

export default bver;
